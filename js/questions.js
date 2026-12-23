// A próbatételek. A jutalom formája: ["betű", hely a megfejtésben].
// extra: fair | curtain | bejgli | books | choir | timer | phonebook | fruit | family
window.WORDS = [5, 5, 7]; // a megfejtés szavainak hossza

window.QUESTIONS = [
  {
    category: "Irodalom",
    title: "Költő kerestetik",
    text: ["Az alábbi versrészlet egy híres magyar költő művéből származik. Ki írta, és mi a vers címe?"],
    quote: ["Nem tudhatom, hogy másnak e tájék mit jelent,", "nekem szülőhazám itt e lángoktól ölelt", "kis ország, messzeringó gyerekkorom világa."],
    inputs: [{ label: "A költő neve" }, { label: "A vers címe" }],
    solution: "Radnóti Miklós: Nem tudhatom",
    condition: "A költő neve és a vers címe is helyes.",
    hint: "A költő a második világháború idején élt és alkotott.",
    rewards: [["O", 12]]
  },
  {
    category: "Éneklés",
    title: "Karácsony az Operaházban",
    extra: "curtain",
    text: [
      "Képzeld el, hogy te vagy a Magyar Állami Operaház világhírű vendégművésze, és több száz ember várja az előadásodat.",
      "Énekeld el a Mennyből az angyal első versszakát operaénekesnőként!",
      "Kötelező kellékek: drámai arckifejezés, teátrális kézmozdulatok, valamint egy ünnepélyes meghajlás az előadás végén.",
      "A családnak kötelező állva tapsolnia."
    ],
    solution: "Mennyből az angyal, első versszak, operaénekesnőként előadva.",
    condition: "Az énekes előadás megtörtént.",
    rewards: [["E", 4], ["N", 9]]
  },
  {
    category: "Logika",
    title: "A rejtélyes bejglievők",
    extra: "bejgli",
    text: [
      "Két anya és két lánya leül a karácsonyi asztalhoz. Mindegyikük megeszik egy egész szelet bejglit.",
      "Mégis összesen csak három szelet fogy el.",
      "Senki nem osztozott a saját szeletén.",
      "Hogyan lehetséges ez?"
    ],
    inputs: [{ label: "A magyarázatod", long: true }],
    solution: "Összesen három ember van az asztalnál: a nagymama, az anya és az anya lánya.",
    condition: "Kiderül, hogy hárman ülnek az asztalnál.",
    hint: "Lehetséges, hogy ugyanaz az ember egyszerre anya és valakinek a lánya?",
    rewards: [["L", 7]]
  },
  {
    category: "Könyvek",
    title: "A titkos könyvtár",
    extra: "books",
    text: [
      "A Jézuska elfelejtette három híres könyv címét, és csak emojikkal tudta feljegyezni őket.",
      "Fejtsd meg, melyik regényekről van szó!"
    ],
    books: [
      { name: "A könyv", emoji: "👑 👦 🌹 🦊 🪐", solution: "A kis herceg", hint: "Egy kisfiú különböző bolygókat látogat meg.", rewards: [["A", 2]] },
      { name: "B könyv", emoji: "🏰 ⚔️ 🌟 🇭🇺", solution: "Egri csillagok", hint: "Gárdonyi Géza írta.", rewards: [["T", 17]] },
      { name: "C könyv", emoji: "🌍 🚂 🚢 🎈 8️⃣0️⃣ 📅", solution: "Nyolcvan nap alatt a Föld körül", hint: "Jules Verne írta.", rewards: [["C", 14]] }
    ],
    solution: "A kis herceg; Egri csillagok; Nyolcvan nap alatt a Föld körül",
    condition: "Könyvenként hagyható jóvá. Segíts, amíg mindhárom megvan.",
    rewards: [["A", 2], ["T", 17], ["C", 14]]
  },
  {
    category: "Zenei műveltség",
    title: "Egy igazi kórustag",
    extra: "choir",
    text: ["Egy négyszólamú vegyes kar énekesei összekeveredtek. Állítsd őket sorrendbe a legmélyebb szólamtól a legmagasabbig! Koppints rájuk egymás után."],
    voices: ["Tenor", "Szoprán", "Basszus", "Alt"],
    inputs: [{ label: "Bónuszkérdés: mit jelent az, hogy egy kórus a cappella énekel?", long: true }],
    solution: "Basszus → Tenor → Alt → Szoprán. A cappella: hangszeres kíséret nélküli éneklés.",
    condition: "Helyes sorrend, és az a cappella magyarázata.",
    hint: "A basszus a legmélyebb, a szoprán a legmagasabb szólam.",
    rewards: [["B", 6]]
  },
  {
    category: "Kreativitás",
    title: "Petőfi karácsonyi kihívása",
    extra: "timer",
    seconds: 90,
    text: [
      "Most nem felismerni kell egy verset, hanem megírni!",
      "Alkoss egy legalább négysoros, lehetőleg rímelő verset, amelyben mindhárom alábbi szó szerepel: Bejgli, Karmester, Zokni.",
      "Másfél perced van. A művet ünnepélyesen elő is kell adni.",
      "A Nobel-díj odaítéléséről később határoz a zsűri."
    ],
    inputs: [{ label: "A versed (ide is írhatod)", long: true }],
    solution: "Saját vers: legalább négy sor, benne a Bejgli, a Karmester és a Zokni.",
    condition: "Legalább négy sorból álló vers mindhárom szóval, előadva. Az idő lejárta nem jelent kiesést.",
    rewards: [["R", 16], ["E", 15]]
  },
  {
    category: "Költészet",
    title: "Az elfelejtett verssorok",
    text: ["A Jézuska elkezdett szavalni, de sajnos elfelejtette a folytatást.", "Ki írta a verset? Mondd el a következő három sort is!"],
    quote: ["Itt van az ősz, itt van újra…"],
    inputs: [{ label: "A költő neve" }, { label: "A folytatás (elmondhatod hangosan is)", long: true }],
    solution: "Petőfi Sándor: Itt van az ősz, itt van újra",
    solutionLines: ["Itt van az ősz, itt van ujra,", "S szép, mint mindig, énnekem.", "Tudja isten, hogy mi okból", "Szeretem? de szeretem."],
    condition: "A költő neve és a három sor. Kisebb szövegeltérés elfogadható.",
    hint: "A második sor így kezdődik: „S szép, mint…”",
    rewards: [["U", 8]]
  },
  {
    category: "Humor és improvizáció",
    title: "Az év könyvszenzációja",
    extra: "phonebook",
    text: [
      "Képzeld el, hogy egy könyvesboltban dolgozol, és a karácsonyi könyvvásár legnagyobb szenzációját kell bemutatnod.",
      "A könyv azonban nem más, mint egy telefonkönyv.",
      "Próbáld meg eladni az egyik családtagnak úgy, mintha az év legizgalmasabb romantikus regénye lenne!",
      "Az ajánlóban szerepeljen egy szerelmi szál, egy váratlan fordulat és egy nyomós érv, hogy miért nem lehet letenni ezt a könyvet.",
      "30–60 másodperces könyvajánlót kérünk."
    ],
    solution: "Telefonkönyv romantikus regényként: szerelmi szál, váratlan fordulat, nyomós érv.",
    condition: "A játékos előadta a rögtönzött könyvajánlót.",
    rewards: [["M", 3], ["T", 10]]
  },
  {
    category: "Logika",
    title: "A Jézuska összekeverte",
    extra: "fruit",
    seconds: 120,
    text: [
      "Három doboz áll előtted. Az egyikben csak alma van, a másikban csak narancs, a harmadikban mindkettő.",
      "A Jézuska azonban mindhárom dobozra rossz feliratot ragasztott.",
      "Egyetlen dobozból húzhatsz ki egyetlen gyümölcsöt, anélkül, hogy belenéznél.",
      "Melyik dobozból húzol, és hogyan állapítod meg mindhárom doboz valódi tartalmát?",
      "Gondolkodási idő: 2 perc."
    ],
    inputs: [{ label: "A megoldásod", long: true }],
    solution: "A VEGYES feliratú dobozból kell húzni: minden felirat hibás, így abban biztosan csak egyféle gyümölcs van.",
    solutionLines: [
      "Ha almát húzunk: VEGYES felirat = alma, NARANCS felirat = vegyes, ALMA felirat = narancs.",
      "Ha narancsot húzunk: VEGYES felirat = narancs, ALMA felirat = vegyes, NARANCS felirat = alma."
    ],
    condition: "A VEGYES doboz választása és a másik kettő levezetése.",
    hint: "Gondolj arra, hogy a VEGYES feliratú doboz biztosan nem tartalmazhat kétféle gyümölcsöt.",
    rewards: [["S", 5], ["N", 13]]
  },
  {
    category: "A nagy finálé",
    title: "Anya és a családi kórus",
    extra: "family",
    text: [
      "Elérkeztél az utolsó próbatételhez. Most végre nem neked kell egyedül bizonyítanod, hanem a családnak is.",
      "Te vagy a karmester, a jelenlévők pedig a frissen megalakult, kétes zenei képességekkel rendelkező családi kórus tagjai.",
      "Válassz egy karácsonyi dalt, oszd ki a feladatokat, és vezényeld le a közös előadást!",
      "A teljesítés feltétele, hogy minden családtag énekeljen, és legalább egy versszakot közösen előadjatok.",
      "A hamisan éneklő családtagokért a karmester nem vonható felelősségre."
    ],
    solution: "Közös karácsonyi éneklés.",
    condition: "A családi kórus előadása megtörtént.",
    rewards: [["J", 1], ["K", 11]]
  }
];
