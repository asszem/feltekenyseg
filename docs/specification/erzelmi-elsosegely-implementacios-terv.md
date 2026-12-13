# Érzelmi elsősegély – implementációs instrukciók

## 1. Cél és hatókör

A meglévő `#quick-support` szekció átalakítása önálló, hét lépésből álló, interaktív érzelmi elsősegély-gyakorlattá. Az olvasó erős féltékenységet élhet át, ezért az elsődleges cél az érzelmi stabilizálódás támogatása. Az önismereti gyakorlatokhoz csak akkor irányítsuk tovább, amikor erre késznek érzi magát.

- [ ] A `src/sections/03-personal-guide.html` fájlban cseréld le a jelenlegi `#quick-support` blokkot.
- [ ] Tartsd meg a meglévő `#quick-support` horgonyt és az oda mutató linkeket.
- [ ] A weboldal többi tartalmát és a sötét témát őrizd meg.
- [ ] Használj natív HTML-t, CSS-t és moduláris vanilla JavaScriptet; ne vezess be új függőséget.

## 2. Bevezető – pontos magyar szöveg

### Most nagyon erős a féltékenység

Ha azért nyitottad meg ezt az oldalt, mert éppen elönt a féltékenység, adj magadnak néhány percet. Lehet, hogy most nehéz másra gondolnod, és úgy érzed, sürgősen tenned kell valamit.

Egyelőre elég, ha magadra figyelsz. A helyzet megértésével ráérsz később foglalkozni.

## 3. A hét lépés – teljes megjelenítendő szöveg

Egyszerre egy lépés jelenjen meg. Az alábbi szövegeket teljes terjedelmükben használd, ne a korábbi UI-prototípus rövidített változatát.

### 1. Figyeld a légzésedet

Helyezkedj el kényelmesen. Figyeld meg, ahogy be- és kiáramlik a levegő. Ha jólesik, lélegezz egy kicsit lassabban, és engedd, hogy a kilégzés valamivel hosszabb legyen. Ne erőltesd. Maradj így néhány légzés erejéig.

Ha a légzésed figyelése kellemetlen, nyugodtan lépj tovább, és figyelj inkább a környezetedre.

### 2. Kapcsolódj a jelenhez

Érezd a talpad alatt a talajt, vagy azt, ahogyan a szék megtartja a testedet. Nézz körül. Figyelj meg néhány tárgyat, színt vagy hangot magad körül.

### 3. Engedd meg magadnak az érzést

Mondd ki magadban: „Most féltékeny vagyok. Ez fáj, és nehéz megélnem.”

Szabad így érezned. Nem kell szégyellned magad miatta, és egyelőre az okát sem kell megértened.

### 4. Adj magadnak időt

Ha késztetést érzel arra, hogy azonnal üzenetet küldj, számonkérj valakit vagy fontos döntést hozz, próbálj várni egy kicsit. Később is lesz lehetőséged elmondani, amit érzel.

### 5. Gondoskodj magadról

Gondold át, mi esne most jól a testednek. Igyál egy pohár vizet, sétálj egyet, zuhanyozz le, hallgass zenét, vagy burkolózz be egy takaróba. Ha van olyan megnyugtató szokásod vagy rituáléd, amely korábban már segített, most is előveheted.

### 6. Kérj támogatást, ha jólesne

Felhívhatsz valakit, akiben megbízol. Akár annyit is mondhatsz neki: „Most nagyon féltékeny vagyok, és jólesne egy kis társaság.”

Nem szükséges rögtön megoldást keresnetek.

### 7. Figyeld meg, hogyan vagy most

Csökkent valamennyire az érzés intenzitása? Könnyebb lélegezned? Tudsz már másra is figyelni?

Ha még mindig nagyon erős a féltékenység, adj magadnak több időt. Ismételd meg azt, ami jólesett, vagy tedd félre egy időre ezt az oldalt.

**Akkor folytasd az önismereti gyakorlatokat, amikor már elég nyugodtnak érzed magad ahhoz, hogy kíváncsisággal tudj a saját érzéseid felé fordulni.**

Ehhez nem kell teljesen elmúlnia a féltékenységnek. Most az is elegendő, ha egy kicsit könnyebb együtt lenned vele.

## 4. Felület és tagolás

- [ ] A bevezető alatt jelenjen meg egy nyugodt, sötét témájú panel.
- [ ] Felül balra: „Érzelmi elsősegély”; jobbra: aktuális lépés, például „1 / 7”.
- [ ] Alatta hét vékony szegmensből álló folyamatjelző, a meglévő színpaletta visszafogott zsályazöld kiemelésével.
- [ ] A panel középső részén a lépés címe, majd a teljes szöveg, jól olvasható bekezdésekre tagolva.
- [ ] Az első lépés címét alulról koncentrikus körök követik. A kör egyszer finoman pulzál, csökkentett mozgás beállításakor mozdulatlan marad. Dekoratív elem, amely nem szabja meg a légzés ritmusát.
- [ ] A szöveg alatt: „Haladj a saját tempódban.”
- [ ] Az alsó vezérlősorban balra a „Vissza”, jobbra a „Tovább, ha készen állok” gomb. Mobilon szükség esetén egymás alatt, a tovább gomb legyen könnyen elérhető.
- [ ] Az első lépésnél a Kilépés gomb a tovább gomb alatt jelenjen meg. A többi lépésnél a Vissza gomb mellett kapjon helyet.
- [ ] A panel magasságát az adott szélességen a leghosszabb lépés határozza meg, így lapozáskor nem változik. Alacsony nézetben a teljes panel görgethető, a lépések szövegének nincs külön görgetősávja.
- [ ] Ne legyen automatikus léptetés, visszaszámlálás, kötelező várakozás, pontszám vagy teljesítményértékelés.

A gyakorlat indításakor modális panel nyílik, és az oldal többi része elsötétül. A Kilépés gomb vagy az Escape bezárja a panelt. JavaScript nélkül a bevezető alatt olvasható a hét lépés.

## 5. Befejező képernyő és navigáció

A hetedik lépésnél a tovább gomb helyett két egyenrangú lehetőség jelenjen meg:

- **Még szükségem van egy kis időre** – visszavisz az első lépéshez; az olvasó bármikor kiléphet vagy megismételheti a gyakorlatot.
- **Már nyugodtabb vagyok, folytatom** – a személyes útmutató következő, önismereti részéhez navigál. Adj stabil horgonyt a hét önismereti lépés címének (például `#personal-guide-steps`), hogy ne az elsősegély-panel elejére ugorjon vissza.

A „Vissza” gomb a hetedik lépésben is maradjon elérhető. Ne követelj meg állapotértékelést vagy válaszadást a továbblépéshez.

## 6. Technikai megvalósítás

- [ ] A lépések tartalma legyen konfigurációvezérelt, például `content/personal-guide/emotional-first-aid.json` fájlban, stabil azonosítókkal, címekkel és bekezdésekkel. Igazodj a repository aktuális konfigurációs konvencióihoz.
- [ ] A meglévő statikus build folyamat generálja le mind a hét lépés szemantikus HTML-tartalmát.
- [ ] JavaScript nélkül minden lépés sorrendben olvasható legyen, a záró útmutatással és a továbblépési linkkel együtt.
- [ ] A JavaScript csak sikeres inicializálás után kapcsolja be az egylépéses nézetet. Külön modulban kezeld, például `assets/js/emotional-first-aid.js`.
- [ ] A CSS-t külön komponensfájlban vagy a meglévő komponensstruktúrában helyezd el. Használd a meglévő design tokeneket; a fájlokat tartsd körülbelül 500 sor alatt.
- [ ] A lépésszám kizárólag memóriában legyen; ne használj localStorage-ot, cookie-t, analitikát vagy hálózati adatküldést ehhez a gyakorlathoz.
- [ ] Lépésváltáskor frissüljön a cím, a számláló és a folyamatjelző. A fókusz kerüljön az új lépés címére (`tabindex="-1"`), szükség esetén görgetéssel.
- [ ] Natív gombok, látható billentyűzetfókusz, legalább 44×44 CSS pixel érintési célméret, WCAG 2.2 AA kontraszt. A folyamatjelző állapota szövegesen is legyen elérhető.
- [ ] Tartsd tiszteletben a `prefers-reduced-motion` beállítást. Ne legyen villogás vagy kötelező animáció.
- [ ] A `#quick-support` közvetlen link továbbra is működjön GitHub Pages alatt, relatív erőforrásútvonalakkal.

## 7. Elfogadási kritériumok

- [ ] A gyakorlat mind a hét lépése pontos magyar szöveggel megjelenik.
- [ ] Előre és hátra lehet haladni, automatikus továbblépés nélkül.
- [ ] A hetedik lépés két lehetősége működik, és az önismereti részre vezető link nem indítja újra az elsősegélyt.
- [ ] A gyakorlat megszakítható; nincs kényszer a befejezésére.
- [ ] JavaScript nélkül is teljes a tartalom.
- [ ] 320, 375, 768 és 1440 pixel szélességen nincs vízszintes görgetés vagy levágott szöveg.
- [ ] Billentyűzettel és képernyőolvasóval használható.
- [ ] Nincs új külső függőség, konzolhiba vagy személyes adat tárolása.
- [ ] A statikus build sikeres, a meglévő hivatkozások működnek.
- [ ] Frissítsd a vonatkozó tartalmi és implementációs specifikációkat, hogy az új elsősegély-gyakorlat legyen a dokumentált változat.
- [ ] Ne commitolj vagy pusholj külön engedély nélkül.
