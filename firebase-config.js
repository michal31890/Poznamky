// ============================================================
//  NASTAVENIE FIREBASE – sem patrí konfigurácia Michalovho projektu
// ============================================================
//  Ako ju získaš: Firebase konzola -> ozubené koliesko (Project settings)
//  -> sekcia "Your apps" -> webová apka (</>) -> "SDK setup and configuration".
//  Skopíruj hodnoty a nahraď nimi texty SEM_VLOZ_... nižšie.
//  Podrobný návod je v súbore README.md.
//
//  POZNÁMKA: Tieto hodnoty NIE SÚ heslá. Môžeš ich bezpečne poslať
//  Morfeusovi, aby ich vložil za teba. Svoje heslo do Google účtu
//  však nikdy nikomu neposielaj!
// ============================================================

export const firebaseConfig = {
  apiKey: "AIzaSyCWnigrvw34ltBkEAip90lbz6VEQzf0pRo",
  authDomain: "poznamky-7401a.firebaseapp.com",
  projectId: "poznamky-7401a",
  storageBucket: "poznamky-7401a.firebasestorage.app",
  messagingSenderId: "370036136851",
  appId: "1:370036136851:web:cca967617df1c11842e666"
};

// Apka podľa tohto pozná, či už je konfigurácia vyplnená.
// Kým sú tam texty SEM_VLOZ_..., zobrazí návod na nastavenie
// a ponúkne skúšobný režim len v tomto telefóne.
export const isFirebaseConfigured = Object.values(firebaseConfig).every(
  (v) => typeof v === "string" && v.length > 0 && !v.includes("SEM_VLOZ")
);
