# Autonomne Taxi – finálny prototyp (Odovzdávka 3)

Mobilný prototyp služby robotaxi v štýle Waymo (React + Vite). Implementuje dva scenáre z návrhu vo Figme:

- **PP01 – hlavný priebeh:** vyhľadanie cieľa → výber vozidla → potvrdenie a platba → sledovanie príchodu vozidla → nástup → jazda → koniec jazdy a hodnotenie.
- **PP02 – problémový priebeh:** oznámenie o poruche vozidla → výber náhradného vozidla (alebo zrušenie cesty s vrátením platby) → pokračovanie jazdy.

## Videoprezentácia

▶ https://youtu.be/OELMSEgu5y4

## Inštalácia a spustenie

Požiadavky: Node.js 18 alebo novší a npm.

```bash
npm install
npm run dev
```

Aplikáciu otvorte na adrese, ktorú vypíše Vite (štandardne <http://localhost:5173>). Prototyp je navrhnutý len pre mobilné zobrazenie: na telefóne vyplní celú obrazovku, na širšom okne sa zobrazí v rámčeku telefónu 402 × 874 px. Server beží s `--host`, takže ho možno otvoriť aj z telefónu v rovnakej sieti.

### Ako vyskúšať scenáre

- **Hlavný priebeh:** klepnite na „Kam idete?“, vyberte Letisko Košice a prejdite jednotlivými krokmi. Čakanie na vozidlo a jazda sú urýchlené (3 minúty čakania trvajú približne 6 sekúnd).
- **Problémový priebeh:** kým vozidlo prichádza alebo kým prebieha jazda, klepnite na malé tlačidlo „⋯“ vpravo hore → **Simulovať poruchu vozidla**. Ak nie ste uprostred cesty, rovnaká ponuka obsahuje **Skok na jazdu s poruchou**.
- Tlačidlo „⋯“ ďalej obsahuje **Preskočiť čakanie / jazdu** a **Začať odznova**.

Všetky údaje (poloha, ceny, vozidlá, platba, volanie podpory) sú simulované, mapa je štylizovaná SVG bez externých služieb.

## Reflexia

**Výsledok.** Digitálny prototyp z Figmy sa podarilo previesť na funkčný interaktívny prototyp, v ktorom sa dá prejsť hlavný aj problémový scenár. Súčasne sa vizuál prepracoval do podoby bližšej Waymo (mapa na celú obrazovku, biele spodné panely, tmavé primárne tlačidlá, tyrkysový akcent) a zapracovali sa zistenia z testovania digitálneho prototypu (pozri tabuľku v sekcii Nepovinné podklady).

**Najdôležitejšie zmeny oproti digitálnemu prototypu**

- vybrané vozidlo a jeho cena sa prenášajú až na obrazovku platby, doplnený je rozpis ceny a platobná metóda,
- počas jazdy je vždy vidieť čas príchodu, zostávajúci čas a vzdialenosť, trasa sa skracuje podľa prejdenej časti a je dostupné tlačidlo Pomoc,
- pri poruche vozidla obrazovka vysvetľuje, že používateľ nie je v ohrození a že náhrada je bez doplatku; možnosti náhrady majú popis a zvýraznenú najrýchlejšiu,
- doplnené je zrušenie cesty s vrátením platby, identifikácia vozidla (ŠPZ, farba, model) a doklad s komentárom na konci jazdy.

**Ktoré pôvodné rozhodnutie sa ukázalo ako nesprávne.** Pôvodné obrazovky S3 a S4 ukazovali rozdielne vozidlo a cenu (Classic 10 € vs. Premium 15 €), čo testovaní účastníci označili za chybu a stratili dôveru v platbu.

**Ktorý problém zostal nevyriešený**

- Tlačidlo na opätovné zamknutie vozidla (zistenie z 1. testovania, závažnosť veľká) **nie je implementované**.
- Obrazovka poruchy neuvádza konkrétnu príčinu poruchy, iba že vozidlo bezpečne zastavilo.
- Prototyp je určený len pre mobilné zobrazenie; mapa, platba a podpora sú iba simulácie.

**Čo by som testoval alebo zmenil v ďalšej iterácii**

- zopakovať testovanie s rovnakými úlohami A–C a porovnať výsledky s prvým kolom (úspešnosť, chyby, čas, subjektívna dôvera v cenu),
- doplniť a otestovať tlačidlo na zamknutie vozidla,
- overiť, či rozpis ceny a text o náhrade zdarma stačia na dôveru pri poruche, alebo treba uviesť aj príčinu,
- otestovať, či je jasné, že „Kabína“ je voliteľná, a či je SOS dostatočne viditeľné bez toho, aby pôsobilo zbytočne alarmujúco,
- otestovať na reálnych zariadeniach rôznych veľkostí (malé telefóny, orientácia na šírku).

## Deklarácia použitia generatívnej AI

- **Použitie AI:** áno.
- **Nástroje:** Claude Code, ChatGPT.
- **Účely:** vygenerovanie zdrojového kódu prototypu (React komponenty, štýly, simulácia pohybu vozidla a stavov scenárov) na základe návrhu vo Figme.
- **Kritické posúdenie:** výstup AI som kontroloval prechodom oboch scenárov v prehliadači. AI pôvodne pridala do prototypu viditeľný popisok „DEMO“ pre ovládanie scenárov; posúdil som, že do finálneho prototypu nepatrí, a nechal som ho nahradiť nenápadným tlačidlom „⋯“. Podobne som požadoval úpravu trasy tak, aby sa zobrazovala iba zostávajúca časť cesty, nie už prejdená.

---

## Nepovinné podklady

> Táto sekcia sa samostatne nehodnotí a nie je súčasťou povinných častí vyššie.

### Odkazy

- **FigJam:** <https://www.figma.com/board/ZSx90aW43Et0LTJuyRoX01/UX-Mykhailo-Oleskiv?node-id=0-1>
- **Figma Design:** <https://www.figma.com/design/cGJp0fLAbHQOP1Ewb9C0K0/UX2-Mykhailo-Oleskiv--Copy-?node-id=0-1>
- **Druhé používateľské testovanie implementovaného prototypu:** zatiaľ nevykonané, preto tu nie sú uvedené žiadne výsledky ani porovnanie s prvým testovaním.

### Podrobný prehľad zmien oproti digitálnemu prototypu

„Manuálne“ = prešiel som to v prehliadači v mobilnom zobrazení; používateľmi to zatiaľ overené nebolo.

| Problém alebo zistenie                                                                                     | Vykonaná zmena                                                                                                                                   | Zdroj rozhodnutia           | Stav overenia                      |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | ---------------------------------- |
| Cena nesedela s výberom (S3 → S4) a chýbal rozpis ceny a platobná metóda                                   | Vybrané vozidlo a cena sa prenášajú až do dokladu; pridaný rozpis ceny a platobná metóda                                                         | FigJam; Figma – think-aloud | Implementované, manuálne           |
| Chýbajú trasa, čas príchodu a pomoc počas jazdy (S8)                                                       | Čas príchodu, zostávajúce minúty a km, trasa sa skracuje podľa prejdenej časti; tlačidlá SOS a Pomoc                                             | FigJam; Figma – think-aloud | Implementované, manuálne           |
| Čakanie na vozidlo: chýba „Zrušiť“, nedá sa spoznať vozidlo, nejasné bubliny „3 min“ a „Dropoff“           | „Zrušiť cestu“ s vrátením platby, ŠPZ/farba/model, popisky „Vyzdvihnutie“ a „Príchod“                                                            | Figma – think-aloud         | Implementované, manuálne           |
| Nejasné „Nastavenia“ a „Štart“, zmiešaný jazyk                                                             | „Začať jazdu“ a voliteľná „Kabína“; všetky texty po slovensky                                                                                    | Figma – think-aloud         | Implementované, manuálne           |
| Vyhľadávanie: nejasné srdiečka, pin s „Walking Tour“, letisko chýba v nedávnych, príliš veľký text         | Označené obľúbené, pin „Letisko Košice“, letisko v nedávnych, menšie písmo                                                                       | FigJam; Figma – think-aloud | Implementované, manuálne           |
| Koniec jazdy: chýba doklad a komentár                                                                      | Zhrnutie, rozbaliteľný doklad, hodnotenie a komentár                                                                                             | Figma – think-aloud         | Implementované, manuálne           |
| Porucha: chýba vysvetlenie, informácia o náhrade zdarma, odkaz na podporu, nejasný rozdiel Premium vs. Lux | Text o bezpečnom zastavení, náhrada bez doplatku, „Kontaktovať podporu“, popis možností a odznak „Najrýchlejšie“; príčina poruchy sa nezobrazuje | FigJam; Figma – think-aloud | Čiastočne implementované, manuálne |
| Chýba tlačidlo na zamknutie vozidla                                                                        | Neimplementované                                                                                                                                 | FigJam                      | Nerealizované                      |
