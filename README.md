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

## Jednorazový prenos starých poznámok z Googlu

Staršia verzia apky synchronizovala poznámky šifrovane cez Firebase
(Google). Nová verzia má preto jednorazové tlačidlo
**„Preniesť poznámky z Googlu“** (na úvodnej obrazovke a ako banner
v apke, kým prenos neprebehne):

1. Prihlásiš sa cez Google a zadáš svoje šifrovacie heslo.
2. Poznámky sa dešifrujú v telefóne a uložia lokálne zašifrované
   tým istým heslom (zlúčia sa podľa id, bez duplicít).
3. Apka sa z Googlu odhlási. **Poznámky v Googli zostanú nedotknuté**
   – nič sa tam nemaže. Zmazanie cloud dát je samostatný ďalší krok,
   až keď budeš mať lokálne poznámky skontrolované a zálohu uloženú.

Súbory `firebase-config.js` a `firestore.rules` sú v repe len kvôli
tomuto prenosu. Pri bežnom štarte apky sa Firebase vôbec nenačítava;
po dokončení prenosu a zmazaní cloud dát sa z apky odstránia.

Staré skúšobné poznámky z predchádzajúcej verzie (nešifrované
v telefóne) sa pri vytvorení trezoru automaticky zašifrujú doň
a pôvodná nešifrovaná kópia sa zmaže.

## Súbory

- `index.html` – celá apka (UI, editor, lokálny trezor v IndexedDB,
  záloha/obnova, jednorazový prenos z Googlu)
- `crypto.js` – šifrovanie (PBKDF2 310 000 iterácií + AES-GCM 256)
- `vault.js` – čistá logika trezoru: zlúčenie poznámok, záloha,
  obnova a prenos z Googlu (testuje sa v Node)
- `manifest.webmanifest`, `sw.js`, ikony – inštalovateľná PWA, offline
- `firebase-config.js`, `firestore.rules` – len na jednorazový prenos
  starých poznámok (pozri vyššie)
