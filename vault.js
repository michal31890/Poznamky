// ============================================================
//  Lokálny trezor poznámok – čistá logika bez DOM a bez siete.
//  Poznámky žijú len v telefóne (IndexedDB), šifrované heslom
//  cez crypto.js. Tento modul rieši:
//   - zlúčenie poznámok podľa id (novšia updatedAt vyhráva),
//   - šifrovanú zálohu do súboru (len ciphertext + metadáta),
//   - obnovu zo zálohy (všetko alebo nič, žiadne čiastočné prepísanie),
//   - jednorazový prenos starých poznámok z Firebase (dešifrovanie
//     starého formátu a zlúčenie; cloud sa nikdy nemení).
//  Používa ho apka (index.html) aj Node testy – testuje sa presne
//  ten istý kód, ktorý beží v telefóne.
// ============================================================
import {
  encryptNote, decryptNote, unlockWithPassword
} from "./crypto.js";

// Väzba ciphertextu na lokálny trezor a konkrétnu poznámku (AAD).
export const LOCAL_VERIFIER_AAD = "poznamky-lokalne-verifier:v1";
export const localNoteAad = (id) => `poznamky-lokalne:v1:${id}`;
// Starý cloud formát (len na jednorazový prenos z Googlu).
export const cloudVerifierAad = (uid) => `poznamky-verifier:v1:${uid}`;
export const cloudNoteAad = (uid, id) => `poznamky:v1:${uid}:${id}`;

export const BACKUP_KIND = "poznamky-sifrovana-zaloha";
export const BACKUP_VERSION = 1;

function codedError(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}

// Doplní chýbajúce polia poznámky na bezpečné predvolené hodnoty.
// Vráti null, ak poznámka nemá použiteľné id.
export function sanitizeNote(n) {
  if (!n || typeof n !== "object" || typeof n.id !== "string" || !n.id) {
    return null;
  }
  const num = (v, dflt) => (Number.isFinite(v) ? v : dflt);
  const note = {
    id: n.id,
    title: typeof n.title === "string" ? n.title : "",
    body: typeof n.body === "string" ? n.body : "",
    category: typeof n.category === "string" && n.category ? n.category : "Ostatné",
    color: typeof n.color === "string" && n.color ? n.color : "siva",
    pinned: !!n.pinned,
    archived: !!n.archived,
    createdAt: num(n.createdAt, num(n.updatedAt, 0)),
    updatedAt: num(n.updatedAt, num(n.createdAt, 0))
  };
  if (typeof n.image === "string" &&
      /^data:image\/(png|jpeg|webp|gif);base64,/.test(n.image) &&
      n.image.length <= 1200000) {
    note.image = n.image;
  }
  return note;
}

// Zlúči prichádzajúce poznámky do existujúcich podľa id.
// Novšia updatedAt vyhráva; rovnaká alebo staršia sa preskočí,
// takže opakovaný prenos/obnova nič neduplikuje ani neprepíše novšie dáta.
// Vráti { merged, changed, added, updated, skipped } – changed sú
// poznámky, ktoré treba zapísať do trezoru.
export function mergeNotes(existing, incoming) {
  const byId = new Map();
  for (const n of existing || []) {
    const s = sanitizeNote(n);
    if (s) byId.set(s.id, s);
  }
  const changed = [];
  let added = 0, updated = 0, skipped = 0;
  for (const raw of incoming || []) {
    const inc = sanitizeNote(raw);
    if (!inc) { skipped++; continue; }
    const cur = byId.get(inc.id);
    if (!cur) {
      byId.set(inc.id, inc);
      changed.push(inc);
      added++;
    } else if (inc.updatedAt > cur.updatedAt) {
      byId.set(inc.id, inc);
      changed.push(inc);
      updated++;
    } else {
      skipped++;
    }
  }
  return { merged: [...byId.values()], changed, added, updated, skipped };
}

// Zašifruje plain poznámky na záznamy pre IndexedDB / zálohu.
// Záznam nesie len id, ciphertext, iv, verziu a čas úpravy.
export async function encryptPlainNotes(key, plainNotes) {
  const records = [];
  for (const raw of plainNotes || []) {
    const n = sanitizeNote(raw);
    if (!n) continue;
    const { id, ...payload } = n;
    const enc = await encryptNote(key, payload, localNoteAad(id));
    records.push({ id, ...enc, updatedAt: n.updatedAt });
  }
  return records;
}

// Rozšifruje záznamy lokálneho trezoru. Poškodené záznamy sa
// nevyhadzujú potichu – vrátia sa v failedIds, aby ich apka mohla
// ukázať ako nečitateľné (a používateľ ich môže zmazať).
export async function decryptLocalRecords(key, records) {
  const notes = [];
  const failedIds = [];
  for (const r of records || []) {
    try {
      const payload = await decryptNote(key, r, localNoteAad(r.id));
      const note = sanitizeNote({ id: r.id, ...payload });
      if (note) notes.push(note);
      else failedIds.push(r.id);
    } catch {
      failedIds.push(r.id);
    }
  }
  return { notes, failedIds };
}

// ---------- Šifrovaná záloha do súboru ----------
// Súbor obsahuje LEN krypto metadáta (soľ + verifier) a zašifrované
// záznamy. Nikdy plaintext, nikdy heslo.
export function buildBackup(meta, records, exportedAt = Date.now()) {
  const notes = (records || []).map((r) => ({
    id: r.id,
    ciphertext: r.ciphertext,
    iv: r.iv,
    version: r.version,
    updatedAt: Number.isFinite(r.updatedAt) ? r.updatedAt : 0
  })).sort((a, b) => a.id.localeCompare(b.id));
  return {
    app: "Poznámky",
    kind: BACKUP_KIND,
    version: BACKUP_VERSION,
    exportedAt,
    crypto: meta,
    notes
  };
}

function isB64(v, maxLen) {
  return typeof v === "string" && v.length > 0 && v.length <= maxLen &&
    /^[A-Za-z0-9+/=]+$/.test(v);
}

// Overí a rozparsuje zálohu. Pri akomkoľvek probléme hodí chybu
// s kódom "bad-backup" – volajúci vtedy nič neprepíše.
export function parseBackup(input) {
  let data = input;
  if (typeof input === "string") {
    try { data = JSON.parse(input); }
    catch { throw codedError("bad-backup", "Súbor zálohy sa nedá prečítať."); }
  }
  const bad = () => codedError("bad-backup",
    "Toto nevyzerá ako záloha z apky Poznámky, alebo je súbor poškodený.");
  if (!data || typeof data !== "object") throw bad();
  if (data.kind !== BACKUP_KIND || data.version !== BACKUP_VERSION) throw bad();
  const meta = data.crypto;
  if (!meta || typeof meta !== "object" ||
      !isB64(meta.salt, 200) ||
      !Number.isInteger(meta.iterations) ||
      meta.iterations < 100000 || meta.iterations > 2000000 ||
      !meta.verifier || !isB64(meta.verifier.iv, 100) ||
      !isB64(meta.verifier.ciphertext, 1000)) throw bad();
  if (!Array.isArray(data.notes) || data.notes.length > 10000) throw bad();
  const seen = new Set();
  const notes = [];
  for (const r of data.notes) {
    if (!r || typeof r.id !== "string" || !r.id || r.id.length > 200 ||
        !isB64(r.ciphertext, 8000000) || !isB64(r.iv, 100) ||
        r.version !== 1) throw bad();
    if (seen.has(r.id)) continue; // duplicitné id v súbore – berieme prvý záznam
    seen.add(r.id);
    notes.push({
      id: r.id, ciphertext: r.ciphertext, iv: r.iv, version: r.version,
      updatedAt: Number.isFinite(r.updatedAt) ? r.updatedAt : 0
    });
  }
  return {
    crypto: meta,
    notes,
    exportedAt: Number.isFinite(data.exportedAt) ? data.exportedAt : null
  };
}

// Odomkne zálohu heslom a rozšifruje VŠETKY poznámky.
// - zlé heslo: chyba "wrong-password" (z crypto.js),
// - čo i len jedna poškodená poznámka: "backup-decrypt-failed".
// Nič sa nevracia čiastočne, takže obnova nikdy neprepíše dáta napoly.
export async function decryptBackupNotes(password, backup) {
  const key = await unlockWithPassword(password, backup.crypto, LOCAL_VERIFIER_AAD);
  const { notes, failedIds } = await decryptLocalRecords(key, backup.notes);
  if (failedIds.length) {
    throw codedError("backup-decrypt-failed",
      "Záloha je poškodená – niektoré poznámky sa nedajú rozšifrovať. " +
      "Nič sa neprepísalo.");
  }
  return { key, notes };
}

// ---------- Jednorazový prenos z Googlu (Firebase) ----------
// cloudDocs: [{ id, ciphertext, iv, version, updatedAt }] zo starého
// Firestore. Rozšifruje ich cloud kľúčom a zlúči do existujúcich
// lokálnych poznámok. Cloud dáta sa len čítajú, nikdy nemenia.
// Nepodarilo rozšifrované poznámky sa vrátia v failedIds a ostatné
// sa prenesú; opakovaný prenos je idempotentný (merge podľa id).
export async function migrateCloudNotes({ cloudKey, uid, cloudDocs, existing }) {
  const plain = [];
  const failedIds = [];
  for (const d of cloudDocs || []) {
    try {
      const payload = await decryptNote(cloudKey, d, cloudNoteAad(uid, d.id));
      const note = sanitizeNote({
        id: d.id, ...payload,
        updatedAt: Number.isFinite(payload.updatedAt)
          ? payload.updatedAt : (d.updatedAt || 0)
      });
      if (note) plain.push(note);
      else failedIds.push(d.id);
    } catch {
      failedIds.push(d.id);
    }
  }
  const result = mergeNotes(existing || [], plain);
  return { ...result, failedIds, cloudCount: (cloudDocs || []).length };
}
