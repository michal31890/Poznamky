# Poznámky – návod na nastavenie

Tvoja vlastná apka na poznámky: tmavé pozadie, farebné poznámky, kategórie
(Práca / Domov / Nákup / Ostatné), vyhľadávanie, pripnutie a archív.
Prihlásiš sa cez Google a poznámky sa samy synchronizujú medzi oboma
telefónmi. Muse na používanie nepotrebuješ – apka bude na tvojom GitHube
ako kalendár a nainštaluješ si ju na plochu telefónu.

**Poznámky sú šifrované tvojím vlastným heslom** (iným, než máš do
Google účtu). Zašifrujú sa ešte v telefóne, skôr než čokoľvek odíde
ku Googlu – vo Firebase je uložený len nečitateľný šifrovaný text.
Ani Google, ani nikto, kto by sa do Firebase vlámal, si poznámky
bez tvojho hesla neprečíta.

Aby synchronizácia fungovala, poznámky musia byť uložené niekde na
internete. Na to použijeme **Firebase od Googlu** – bezplatný plán (Spark),
bez platobnej karty. Pre osobné poznámky je zadarmo s veľkou rezervou.

> **Je to bezpečné?** Áno, ak dodržíš tento návod:
> - Do apky sa prihlasuješ svojím Google účtom, heslo zadávaš len Googlu.
> - Bezpečnostné pravidlá (súbor `firestore.rules`) dovolia každému
>   prihlásenému človeku vidieť **len jeho vlastné** dáta. Nikto iný –
>   ani neprihlásený návštevník, ani iný Google účet – sa k tvojim
>   dátam nedostane.
> - Aj keby sa niekto cez pravidlá dostal, nájde len **šifrovaný text**.
>   Kľúč na jeho prečítanie vzniká z tvojho šifrovacieho hesla len
>   v tvojom telefóne a nikam sa neposiela.
> - Konfigurácia Firebase (apiKey a pod.) **nie je heslo**. Môžeš ju
>   bezpečne poslať Morfeusovi. Svoje heslá – do Google účtu ani
>   šifrovacie – však **nikdy nikomu neposielaj**. Ani Morfeusovi,
>   ten ich nepotrebuje.
>
> **Dôležité:** ak šifrovacie heslo zabudneš, poznámky sa nedajú
> obnoviť – nepomôže Google ani Morfeus. Napíš si ho na papier
> a odlož doma na bezpečné miesto.

Celé nastavenie trvá asi 10 minút a robí sa len raz. Morfeus ťa ním
prevedie krok za krokom, tento návod je záloha.

---

## Krok 1: Vytvor Firebase projekt

1. Otvor **console.firebase.google.com** a prihlás sa svojím Google účtom.
2. Klikni **Create a project** (Vytvoriť projekt).
3. Názov projektu napr. `moje-poznamky`. Pokračuj tlačidlom **Continue**.
4. Google Analytics môžeš **vypnúť** (nie je potrebná), potom
   **Create project** a chvíľu počkaj.

Projekt je automaticky na bezplatnom pláne Spark – kartu nikde nezadávaš.

## Krok 2: Zapni prihlásenie cez Google

1. V ľavom menu: **Build → Authentication** → **Get started**.
2. Záložka **Sign-in method** → klikni na **Google**.
3. Prepínač **Enable** zapni, vyber svoj e-mail ako „Project support email“
   a klikni **Save**.

## Krok 3: Vytvor databázu Firestore

1. V ľavom menu: **Build → Firestore Database** → **Create database**.
2. Zvoľ **Start in production mode** (produkčný režim) → **Next**.
3. Poloha (location): vyber európsku, napr. **eur3 (europe-west)** →
   **Enable** a počkaj, kým sa databáza vytvorí.

## Krok 4: Vlož bezpečnostné pravidlá

Tento krok je dôležitý – pravidlá strážia, aby tvoje poznámky videl len ty.

1. Vo Firestore Database klikni na záložku **Rules**.
2. Zmaž, čo tam je, a vlož celý obsah súboru **`firestore.rules`**
   (Morfeus ti ho pošle, alebo ho nájdeš v tomto priečinku).
3. Klikni **Publish**.

## Krok 5: Zaregistruj webovú apku a skopíruj konfiguráciu

1. Klikni na **ozubené koliesko** vedľa „Project Overview“ →
   **Project settings**.
2. Dole v sekcii **Your apps** klikni na ikonu webu **`</>`**.
3. Názov apky napr. `Poznamky`, zaškrtávacie políčko Firebase Hosting
   **nezaškrtávaj**. Klikni **Register app**.
4. Zobrazí sa kód s `firebaseConfig = { apiKey: "...", ... }`.
   **Túto konfiguráciu skopíruj a pošli Morfeusovi** – vloží ju do súboru
   `firebase-config.js` za teba. (Ak si to chceš urobiť sám, nahraď ňou
   texty `SEM_VLOZ_...` v tom súbore.)

Opakujem: konfigurácia nie je heslo, jej zdieľanie je bezpečné.

## Krok 6: Povoľ prihlásenie z tvojho GitHubu

Aby Google dovolil prihlásenie z adresy tvojej apky:

1. **Build → Authentication** → záložka **Settings**.
2. Sekcia **Authorized domains** → **Add domain**.
3. Napíš presne: `michal31890.github.io` → **Add**.

## Krok 7: Nahratie na GitHub a inštalácia

Toto urobí Morfeus: vytvorí na tvojom GitHube nový repozitár (napr.
`Poznamky`), nahrá doň tieto súbory a zapne GitHub Pages – rovnako ako pri
kalendári. Potom:

1. Otvor odkaz apky v Chrome na **prvom telefóne**, prihlás sa cez Google
   a nainštaluj apku (tlačidlo **📲 Inštalovať apku**, prípadne menu
   prehliadača → Inštalovať aplikáciu).
2. Apka ťa vyzve vymyslieť si **šifrovacie heslo** (aspoň 10 znakov,
   najlepšie krátka veta, ktorú si zapamätáš). Zadaj ho dvakrát.
   **Napíš si ho na papier a odlož doma** – bez neho sa poznámky
   nedajú prečítať, ani obnoviť.
3. To isté urob na **druhom telefóne** – prihlás sa **tým istým**
   Google účtom a zadaj **to isté šifrovacie heslo** na odomknutie.
4. Napíš poznámku na jednom telefóne a pozri sa na druhý – do pár sekúnd
   tam bude. 🎉

Na iPhone sa inštaluje cez **Zdieľať → Pridať na plochu**.

---

## Ako apku používať

- **＋ Nová poznámka** – vytvorí poznámku. V editore si vyberieš **farbu**
  a **kategóriu**.
- Ťuknutím na poznámku ju upravíš. V editore je aj **📌 Pripnúť**
  (dôležité poznámky zostanú hore), **🗄️ Archivovať** a **🗑️ Zmazať**.
- Na karte poznámky sú rýchle tlačidlá 📌 a 🗄️.
- Hore je **vyhľadávanie** a farebné **kategórie** – proti chaosu.
  Archivované poznámky nájdeš v záložke **Archív**.
- Poznámky fungujú aj **bez internetu** – uložia sa v telefóne a po
  pripojení sa samy dosynchronizujú. Hore vidíš stav
  „šifrované a synchronizované ✓“.
- **🔒 Zamknúť** hore zamkne poznámky – apka si znova vypýta
  šifrovacie heslo. Hodí sa, keď telefón niekomu požičiaš.
- Pri odomykaní môžeš zaškrtnúť **„Zapamätať odomknutie na tomto
  telefóne“** – apka sa potom heslo pýtať nebude. Je to pohodlné,
  ale kto vie otvoriť tvoj odomknutý telefón, otvorí aj poznámky.
  Odhlásenie aj zamknutie zapamätané odomknutie zmažú.

## Skúšobný režim

Kým nie je Firebase nastavený (alebo keď sa nechceš prihlasovať), apka
ponúkne „Vyskúšať bez prihlásenia“. Poznámky zo skúšobného režimu zostávajú
**len v tom jednom telefóne**, **nie sú šifrované heslom**,
nesynchronizujú sa a po prihlásení sa neprenesú – slúžia len na
vyskúšanie vzhľadu. Dôležité veci si preto píš až po prihlásení
cez Google a odomknutí heslom.

## Ako šifrovanie funguje (jednoducho)

- Pri prvom prihlásení si vymyslíš **šifrovacie heslo**. Z neho sa
  v telefóne vypočíta tajný kľúč. Heslo ani kľúč **nikdy neopustia
  telefón** (kľúč len ak si sám zapneš „Zapamätať odomknutie“,
  a aj vtedy zostáva uložený len v tom telefóne).
- Každá poznámka – nadpis, text, kategória, farba, pripnutie aj archív –
  sa tým kľúčom zašifruje ešte pred odoslaním. Ku Googlu odíde len
  nečitateľný text, z ktorého sa bez hesla nič nedá vyčítať.
- Na druhom telefóne zadáš to isté heslo, kľúč sa vypočíta znova
  a poznámky sa rozšifrujú. Preto synchronizácia funguje, hoci
  Google obsah poznámok nikdy nevidí.
- **Čo Google vidí:** že máš nejaké poznámky, koľko ich je, kedy
  si ich naposledy upravil a ako sú veľké (šifrované). **Čo nevidí:**
  nadpisy, texty, kategórie ani farby.
- Nesprávne heslo apka spozná a poznámky neodomkne. Počet pokusov
  nie je obmedzený, ale každé skúšanie hesla trvá zámerne dlhšie
  (preto odomknutie chvíľu trvá) – hádať heslo sa tak neoplatí.
  Aj tak si zvoľ heslo, ktoré sa nedá ľahko uhádnuť: žiadne dátumy
  narodenia ani mená, radšej krátku vetu.

## Časté otázky

**Koľko to stojí?** Nič. Bezplatný plán Spark pre osobné poznámky stačí
s obrovskou rezervou a bez zadanej karty ti Google nič nemôže strhnúť.

**Čo ak stratím telefón?** Zašifrované poznámky sú v tvojom Google
účte, nie len v telefóne. Na novom telefóne sa prihlásiš, zadáš
šifrovacie heslo a máš ich späť.

**Čo ak zabudnem šifrovacie heslo?** Poznámky sa nedajú obnoviť –
ani Google, ani Morfeus ti s tým nepomôže, lebo heslo poznáš len ty.
Preto si ho napíš na papier a odlož doma. Ak heslo stratíš a poznámky
ešte máš otvorené v telefóne, prepíš si ich včas inam.

**Môže moje poznámky vidieť niekto iný?** Nie. Pravidlá z kroku 4 dovolia
prístup len tvojmu účtu a aj tak by našiel len šifrovaný text.
Kto pozná odkaz apky, uvidí len prihlasovaciu obrazovku.

**A čo keď niekto hackne Firebase/Google?** Získa len šifrované texty,
z ktorých bez tvojho hesla nič neprečíta. Práve preto sme šifrovanie
pridali. Dôležité je mať silné šifrovacie heslo a zapnuté dvojstupňové
overenie na Google účte.

**Prečo sa mám prihlasovať?** Bez prihlásenia by apka nevedela, čie
zašifrované poznámky má stiahnuť – a synchronizácia medzi telefónmi
by nefungovala. Prihlásenie cez Google rieši prenos, šifrovacie heslo
rieši súkromie.
