# Poznámky

Osobná apka na poznámky: tmavé pozadie, farebné poznámky, kategórie
(Práca / Domov / Nákup / Ostatné), vyhľadávanie, pripínanie,
archivovanie, klikateľné odkazy a jeden obrázok v poznámke
(z galérie, fotoaparátu alebo prilepením zo schránky).

**Bez Googlu a bez synchronizácie.** Poznámky žijú len v telefóne,
šifrované vlastným heslom (PBKDF2 + AES-GCM, šifrovanie prebieha
v telefóne). Na internet apka pri bežnom používaní vôbec nesiaha –
funguje aj offline a dá sa nainštalovať ako PWA
(Chrome: Inštalovať aplikáciu; iPhone Safari: Zdieľať → Pridať na plochu).

Živá verzia: https://michal31890.github.io/Poznamky/

## Odomykanie

- Pri vytvorení hesla (alebo pri odomknutí) je predvolene zaškrtnuté
  **„Zapamätať odomknutie na tomto telefóne“** – apka sa potom otvára
  bez hesla a chráni ju zámok telefónu (odtlačok/PIN). Kto vie otvoriť
  odomknutý telefón, otvorí aj poznámky.
- Tlačidlo **🔒 Zamknúť** zapamätané odomknutie zmaže a ďalšie
  otvorenie si vyžiada heslo.
- Heslo treba aj na novom telefóne a pri obnove zálohy.

## Záloha (dôležité!)

Poznámky sú len v telefóne. **Keď sa telefón stratí, pokazí alebo
apku zmažeš, bez zálohy sú poznámky preč.** Rovnako: **zabudnuté
heslo = poznámky sa nedajú obnoviť**, nepomôže nikto. Heslo si napíš
na papier a odlož doma.

- **💾 Uložiť zálohu** vytvorí súbor `poznamky-zaloha-DATUM.json`.
  Súbor je šifrovaný tvojím heslom – obsahuje len nečitateľný
  ciphertext, nikdy čitateľné poznámky ani heslo. Odlož si ho na
  bezpečné miesto (napr. do Súborov, na počítač alebo USB).
- **📂 Obnoviť zálohu** súbor načíta, po zadaní hesla zálohy poznámky
  zlúči s tými v telefóne (novšia verzia poznámky vyhráva, nič sa
  neduplikuje). Na novom telefóne obnova vytvorí trezor z hesla zálohy.
- Zálohu si rob pravidelne, hlavne po väčších zmenách.

Staré skúšobné poznámky z predchádzajúcej verzie (nešifrované
v telefóne) sa pri vytvorení trezoru automaticky zašifrujú doň
a pôvodná nešifrovaná kópia sa zmaže.

## Súbory

- `index.html` – celá apka (UI, editor, lokálny trezor v IndexedDB,
  záloha/obnova)
- `crypto.js` – šifrovanie (PBKDF2 310 000 iterácií + AES-GCM 256)
- `vault.js` – čistá logika trezoru: zlúčenie poznámok, záloha
  a obnova (testuje sa v Node)
- `manifest.webmanifest`, `sw.js`, ikony – inštalovateľná PWA, offline
