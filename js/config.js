// Itt tudod személyre szabni a játékot. Mentés után töltsd fel újra a fájlt.
window.CONFIG = {
  // Játékmesteri PIN (négy számjegy). Csak a véletlen megnyitás ellen véd.
  pin: "2412",

  // Külön játékmesteri készülék: a játék linkje + "?jm" a végén.
  // false: minden egy gépen megy, mint korábban.
  remote: true,
  // A két készülék közös "szobája". Ha átírod, mindkét gépen frissítsd az oldalt.
  room: "akk-q7m2x9fd4k",
  brokers: ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"],

  // A nyitólevél és a leleplezés megszólítása.
  salutation: "Kedves Anya!",
  congrats: "Gratulálunk, Anya!",

  // Koncert adatai. Ami üres, az nem jelenik meg.
  concertDate: "",   // pl. "2027. március 12. 20:00"
  concertVenue: "",  // pl. "Budapest, …"

  // Előadói fotó, relatív útvonal. Pl. "assets/foto.jpg". Üresen nem jelenik meg.
  artistPhoto: "",

  // Zenei videó. Üresen a "Induljon a zene!" gomb eltűnik.
  musicUrl: "https://www.youtube.com/watch?v=oofSnsGkops",

  // Személyes üzenet, soronként (bekezdésenként) egy elem.
  message: [
    "Kedves Anya!",
    "A legszebb történeteket nem mindig könyvekben olvassuk, a legszebb dallamokat pedig nem mindig mi énekeljük.",
    "Idén egy olyan élményt kapsz, amelyben te lehetsz a közönség.",
    "Nagyon boldog karácsonyt! ❤️"
  ]
};
