// ============================================================
//  Šifrovanie poznámok (end-to-end) – WebCrypto
// ============================================================
//  Poznámky sa šifrujú priamo v telefóne Michalovým vlastným
//  šifrovacím heslom (iným, než je heslo do Google účtu).
//  Do Firebase odchádza len nečitateľný šifrovaný text (ciphertext),
//  takže Google ani nikto, kto by sa do Firebase vlámal, si poznámky
//  bez hesla neprečíta.
//
//  - Kľúč sa odvodzuje z hesla cez PBKDF2 (SHA-256, 310 000 iterácií,
//    náhodná soľ pre každého používateľa).
//  - Samotné šifrovanie: AES-GCM 256, náhodné IV pre každú poznámku.
//  - Heslo ani odvodený kľúč sa nikdy nikam neposielajú.
//  - Kľúč je non-extractable: z prehliadača sa nedá vyexportovať.
//
//  Tento modul používa apka (index.html) aj Node test, aby sa
//  testoval presne ten istý kód, ktorý beží v telefóne.
// ============================================================

export const CRYPTO_VERSION = 1;
export const PBKDF2_ITERATIONS = 310000;
const SALT_BYTES = 32;
const IV_BYTES = 12; // štandard pre AES-GCM
const VERIFIER_PLAINTEXT = "poznamky-verifier-v1";

const subtle = globalThis.crypto.subtle;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

// ---------- Base64 (prehliadač aj Node) ----------
export function bytesToB64(bytes) {
  let bin = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}
export function b64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// ---------- Odvodenie kľúča z hesla ----------
export async function deriveKey(password, saltBytes, iterations = PBKDF2_ITERATIONS) {
  const baseKey = await subtle.importKey(
    "raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]
  );
  return subtle.deriveKey(
    { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false, // non-extractable – kľúč sa nedá z prehliadača vybrať
    ["encrypt", "decrypt"]
  );
}

// ---------- Šifrovanie / dešifrovanie textu ----------
export async function encryptText(key, plaintext, aad = "") {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const params = { name: "AES-GCM", iv };
  if (aad) params.additionalData = encoder.encode(aad);
  const ct = await subtle.encrypt(params, key, encoder.encode(plaintext));
  return { iv: bytesToB64(iv), ciphertext: bytesToB64(new Uint8Array(ct)) };
}

export async function decryptText(key, ivB64, ciphertextB64, aad = "") {
  const params = { name: "AES-GCM", iv: b64ToBytes(ivB64) };
  if (aad) params.additionalData = encoder.encode(aad);
  const pt = await subtle.decrypt(params, key, b64ToBytes(ciphertextB64));
  return decoder.decode(pt);
}

// ---------- Krypto metadáta (soľ + overovač hesla) ----------
// Ukladajú sa do Firestore ako users/{uid}/meta/crypto. Neobsahujú
// heslo ani kľúč – len soľ, počet iterácií a známy text zašifrovaný
// kľúčom (verifier), podľa ktorého apka spozná nesprávne heslo.
export async function createCryptoMeta(password, aad = "") {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const key = await deriveKey(password, salt, PBKDF2_ITERATIONS);
  const verifier = await encryptText(key, VERIFIER_PLAINTEXT, aad);
  return {
    key,
    meta: {
      version: CRYPTO_VERSION,
      salt: bytesToB64(salt),
      iterations: PBKDF2_ITERATIONS,
      verifier
    }
  };
}

// Overí, či kľúč patrí k metadátam (rozšifruje verifier).
export async function verifyKey(key, meta, aad = "") {
  try {
    const pt = await decryptText(key, meta.verifier.iv, meta.verifier.ciphertext, aad);
    return pt === VERIFIER_PLAINTEXT;
  } catch {
    return false;
  }
}

// Odomknutie heslom. Pri nesprávnom hesle hodí chybu s kódom
// "wrong-password", aby apka mohla ukázať priateľskú hlášku.
export async function unlockWithPassword(password, meta, aad = "") {
  const iterations = Number(meta && meta.iterations);
  if (!meta || typeof meta.salt !== "string" || !meta.verifier ||
      !Number.isInteger(iterations) || iterations < 100000 || iterations > 2000000) {
    const e = new Error("Poškodené šifrovacie nastavenie.");
    e.code = "bad-meta";
    throw e;
  }
  const key = await deriveKey(password, b64ToBytes(meta.salt), iterations);
  if (!(await verifyKey(key, meta, aad))) {
    const e = new Error("Nesprávne heslo.");
    e.code = "wrong-password";
    throw e;
  }
  return key;
}

// ---------- Poznámky ----------
// Šifruje sa celý obsah poznámky (nadpis, text, kategória, farba,
// pripnutie, archív aj časy) ako JSON. Vo Firestore zostane len
// ciphertext, iv, verzia a čas úpravy na zoradenie.
export async function encryptNote(key, payload, aad = "") {
  const { iv, ciphertext } = await encryptText(key, JSON.stringify(payload), aad);
  return { ciphertext, iv, version: CRYPTO_VERSION };
}

export async function decryptNote(key, doc, aad = "") {
  const json = await decryptText(key, doc.iv, doc.ciphertext, aad);
  return JSON.parse(json);
}
