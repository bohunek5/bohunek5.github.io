/* ==========================================================================
   LIK CZARTER — Zweryfikowane dane floty, cennika 2026, rabatów, tras i FAQ
   Źródło: lik-czarter.pl (LIK Czarter Andrzej Wierzchowski, Yacht Port Piękna Góra)
   ========================================================================== */
window.LIK_DATA = {
  company: {
    name: "LIK Czarter",
    legalName: "LIK Czarter Andrzej Wierzchowski",
    since: 1996,
    nip: "8451112998",
    phone: "+48 602 736 953",
    phoneRaw: "+48602736953",
    email: "biuro@lik-czarter.pl",
    portName: "Yacht Port Piękna Góra",
    portAddress: "Piękna Góra 4C, 11-500 Giżycko, woj. warmińsko-mazurskie",
    correspondenceAddress: "ul. Polna 30, 11-612 Kruklanki",
    mapsUrl: "https://maps.google.com/maps?z=16&q=pi%C4%99kna+g%C3%B3ra+4c,+11-500+gi%C5%BCycko",
    pickupHours: "16:00 – 19:00 (sobota)",
    returnHours: "9:00 – 12:00 (sobota)",
    depositPercent: 30,
    cleaningFee: 100,
    chemToiletFee: 30
  },

  seasons2026: [
    { id: "s0", label: "30.04 – 03.05", short: "Majówka", full: "30.04 – 03.05 (Majówka)" },
    { id: "s1", label: "03.05 – 03.06", short: "Maj", full: "03.05 – 03.06 (Wiosna)" },
    { id: "s2", label: "03.06 – 07.06", short: "Boże Ciało", full: "03.06 – 07.06 (Boże Ciało)" },
    { id: "s3", label: "07.06 – 27.06", short: "Czerwiec", full: "07.06 – 27.06 (Przedsezon)" },
    { id: "s4", label: "27.06 – 11.07", short: "Początek lata", full: "27.06 – 11.07 (Sezon wysoki)" },
    { id: "s5", label: "11.07 – 22.08", short: "Szczyt sezonu", full: "11.07 – 22.08 (Szczyt wakacji)" },
    { id: "s6", label: "22.08 – 29.08", short: "Koniec sierpnia", full: "22.08 – 29.08 (Koniec wakacji)" },
    { id: "s7", label: "29.08 – 30.09", short: "Wrzesień", full: "29.08 – 30.09 (Babie lato)" }
  ],

  discounts: [
    { id: "early", label: "Rezerwacja do 31 marca", detail: "Wcześniejsza rezerwacja terminu", percent: 5 },
    { id: "long14", label: "Czarter 14 dni i więcej", detail: "Dłuższy rejs po Mazurach", percent: 5 },
    { id: "loyal", label: "Stały klient (powyżej 3 sezonów)", detail: "Przy czarterze minimum 7 dni", percent: 5 }
  ],

  yachts: [
    {
      id: "antila-30",
      name: "Antila 30",
      category: "over82",
      categoryLabel: "Powyżej 8,20 m",
      year: "2023",
      berthsLabel: "8+2",
      maxCrew: 10,
      cabins: 3,
      length: "9,45 m",
      width: "3,20 m",
      draft: "0,44 / 1,79 m",
      cabinHeight: "1,91 m",
      sailArea: "41 m²",
      engine: "Mercury 15 KM (pawęż)",
      heating: true,
      thruster: true,
      featured: true,
      badge: "Flagowy · 2023",
      deposit: 2000,
      images: ["./assets/antila-30.webp", "./assets/antila-30-2.webp"],
      shortDesc: "Flagowy jacht z 3 zamykanymi kabinami, dziobowym sterem strumieniowym, elektrycznym WC ze zbiornikiem 60 l, ciepłą wodą, ogrzewaniem Webasto i pełnym tentem.",
      fullDesc: "Nowoczesna konstrukcja stoczni Antila-Yachts o dynamicznej sylwetce i ergonomicznym kokpicie dla załogi do 10 osób. Płetwa sterowa na pawęży sprzężona z kołem sterowym pozwala wygodnie dobić do brzegu, a ster strumieniowy ułatwia manewry portowe w ciasnych przystaniach. Na pokładzie szprycbuda i bimini połączone tentem oraz instalacja ciepłej wody.",
      prices: [800, 680, 880, 750, 800, 880, 800, 650],
      equipment: [
        "Dziobowy ster strumieniowy",
        "Ogrzewanie Webasto",
        "WC stacjonarne elektryczne (zbiornik 60 l)",
        "Ciepła i zimna woda (zbiornik 100 l)",
        "Szprycbuda, bimini i tent",
        "Echosonda",
        "Silnik Mercury 15 KM",
        "Koło sterowe",
        "Lodówka 12V i kuchenka 2-palnikowa",
        "Instalacja 12V / 230V",
        "Radio i TV",
        "Lazy jack, sztywny sztag z rolerem, bramka do masztu"
      ]
    },
    {
      id: "antila-27-familii",
      name: "Antila 27 Familii",
      category: "over82",
      categoryLabel: "Powyżej 8,20 m",
      year: "2022",
      berthsLabel: "8+2",
      maxCrew: 10,
      cabins: 3,
      length: "8,24 m",
      width: "2,98 m",
      draft: "0,38 / 1,65 m",
      cabinHeight: "1,85 m",
      sailArea: "38 m²",
      engine: "Zaburtowy",
      heating: true,
      thruster: false,
      featured: true,
      badge: "3 kabiny · Rodzinny",
      deposit: 1000,
      images: ["./assets/antila-27.webp", "./assets/antila-27-2.webp"],
      shortDesc: "Rodzinna wersja cenionej Antili 27 rozbudowana o 3 zamykane kabiny. Łączy szybkie, pewne żeglowanie z komfortem dla 8–10 osób i ogrzewaniem Webasto.",
      fullDesc: "Antila 27 Familii powstała na bazie sprawdzonego kadłuba Antili 27 i została doposażona w trzecią zamykaną kabinę. Nie straciła zwinności na żaglach, a zyskała wygodę dla większych rodzin i dwóch zaprzyjaźnionych załóg. Na pokładzie znajdziesz m.in. stolik w kokpicie, szprycbudę, tent, lodówkę 12V i ogrzewanie Webasto.",
      prices: [550, 450, 600, 500, 550, 600, 550, 400],
      equipment: [
        "3 zamykane kabiny",
        "Ogrzewanie Webasto",
        "Szprycbuda i tent",
        "Stolik w kokpicie",
        "Lodówka 12V i wyposażony kambuz",
        "Kuchenka gazowa 2-palnikowa",
        "Instalacja wody pitnej i 12V / 230V",
        "Kabina WC (toaleta chem. opcjonalnie)",
        "TV i radio",
        "Lazy jack, sztywny sztag z rolerem, bramka do masztu"
      ]
    },
    {
      id: "sedna-26",
      name: "Sedna 26",
      category: "mid",
      categoryLabel: "7,00 – 8,20 m",
      year: "2021",
      berthsLabel: "6+1",
      maxCrew: 7,
      cabins: 2,
      length: "7,65 m",
      width: "2,85 m",
      draft: "0,39 / 1,67 m",
      cabinHeight: "1,80 m",
      sailArea: "31,5 m²",
      engine: "Zaburtowy",
      heating: true,
      thruster: false,
      featured: true,
      badge: "Obszerne wnętrze",
      deposit: 1000,
      images: ["./assets/sedna-26.webp", "./assets/sedna-26-2.webp"],
      shortDesc: "Wygodny, łatwy w prowadzeniu jacht turystyczny dla maksymalnie 7 osób. Wszystkie fały sprowadzone do kokpitu umożliwiają obsługę nawet w 2 osoby.",
      fullDesc: "Sedna 26 czerpie z udanej konstrukcji większej Sedny 30. Wyróżnia się przestronnym jak na ten metraż wnętrzem (1,80 m wysokości w kabinie), ogrzewaniem, lodówką oraz pełną instalacją 12V/230V. Dzięki fałom sprowadzonym do kokpitu, lazy jackowi i rolerowi foka świetnie sprawdza się na spokojnych rejsach rodzinnych.",
      prices: [420, 330, 480, 380, 420, 420, 350, 250],
      equipment: [
        "Ogrzewanie",
        "Lodówka i wyposażenie kambuza",
        "Instalacja wody pitnej i gazowa",
        "Instalacja 12V i 230V + prostownik",
        "Kabina WC",
        "Radio",
        "Sztywny sztag z rolerem i lazy jack",
        "Wszystkie fały w kokpicie",
        "Silnik zaburtowy"
      ]
    },
    {
      id: "aquantic-25t",
      name: "Aquantic 25T",
      category: "mid",
      categoryLabel: "7,00 – 8,20 m",
      year: "2023",
      berthsLabel: "6+2",
      maxCrew: 8,
      cabins: 1,
      length: "7,49 m",
      width: "2,88 m",
      draft: "0,33 / 1,40 m",
      cabinHeight: "1,85 m",
      sailArea: "30 m²",
      engine: "Zaburtowy",
      heating: true,
      thruster: false,
      featured: true,
      badge: "Rocznik 2023 · 7,49 m",
      deposit: 1000,
      images: ["./assets/aquantic-25t.webp", "./assets/aquantic-25t-2.webp"],
      shortDesc: "Nowoczesny jacht z rocznika 2023 w klasie do 7,5 m. Płytkie zanurzenie 33 cm, wysokość 1,85 m w kabinie, ogrzewanie Webasto i stolik w kokpicie.",
      fullDesc: "Aquantic 25T to bardzo dobrze zagospodarowany jacht w popularnej klasie do 7,5 m długości kadłuba. Zapewnia dużo przestrzeni nad koją rufową, liczne jaskółki i szafki, lodówkę 12V, ogrzewanie olejowe Webasto oraz zamykaną kabinę WC. Niskie zanurzenie bez miecza (0,33 m) ułatwia cumowanie na dziko przy płytkich brzegach.",
      prices: [400, 310, 460, 350, 400, 400, 340, 230],
      equipment: [
        "Ogrzewanie olejowe Webasto",
        "Lodówka 12V i kuchenka 2-palnikowa",
        "Stolik w kokpicie i tent",
        "Instalacja wody pitnej i 12V / 230V",
        "Zamykana kabina WC",
        "Prostownik i sprzęt ratunkowy",
        "Bramka do masztu, sztywny sztag z rolerem",
        "Lazy jack",
        "Silnik zaburtowy"
      ]
    },
    {
      id: "phobos-25ex",
      name: "Phobos 25EX",
      category: "mid",
      categoryLabel: "7,00 – 8,20 m",
      year: "2022",
      berthsLabel: "7",
      maxCrew: 7,
      cabins: 1,
      length: "7,49 m",
      width: "2,86 m",
      draft: "0,34 / 1,44 m",
      cabinHeight: "1,80 m",
      sailArea: "30 m²",
      engine: "Zaburtowy",
      heating: false,
      thruster: false,
      featured: true,
      badge: "Rocznik 2022 · 7,49 m",
      deposit: 1000,
      images: ["./assets/phobos-25ex.webp"],
      shortDesc: "Jasny, nowoczesny jacht projektu Wojciecha Spisaka z zamykaną koją rufową, prysznicem i stolikiem w kokpicie oraz kadłubem 7,49 m.",
      fullDesc: "Phobos 25EX łączy nowoczesną, dobrze doświetloną linię kadłuba z wysoką statecznością i łatwym prowadzeniem. Pod pokładem oferuje 7 miejsc do spania (w tym zamykaną koję rufową), dobrze wyposażony kambuz z lodówką oraz kabinę WC. Szeroki kadłub i zanurzenie 34 cm sprawiają, że bez trudu podejdziesz rufą do brzegu.",
      prices: [400, 310, 460, 350, 400, 400, 340, 230],
      equipment: [
        "Zamykana koja rufowa",
        "Prysznic w kokpicie i stolik",
        "Tent na bom",
        "Lodówka i pełny kambuz",
        "Instalacja wody pitnej, zaburtowej, gazowa i 230V",
        "Kabina WC (toaleta chemiczna)",
        "Radio CD / MP3 / USB",
        "Bramka do masztu, sztywny sztag z rolerem, lazy jack"
      ]
    },
    {
      id: "antila-24-4",
      name: "Antila 24.4",
      category: "mid",
      categoryLabel: "7,00 – 8,20 m",
      year: "2021–2023",
      berthsLabel: "6+2",
      maxCrew: 8,
      cabins: 0,
      length: "7,35 m (całk. 8,30 m)",
      width: "2,70 m",
      draft: "0,32 / 1,36 m",
      cabinHeight: "1,88 m",
      sailArea: "30 m²",
      engine: "Przyczepny 4 KM",
      heating: true,
      thruster: false,
      featured: false,
      badge: "Wysokość 1,88 m",
      deposit: 1000,
      images: ["./assets/antila-24-4.webp", "./assets/antila-24-4-2.webp"],
      shortDesc: "Szybki, nowoczesny jacht z pełną wysokością stania 1,88 m, ogrzewaniem, TV i bardzo dobrą widocznością z kokpitu. Z łatwością obsługiwany nawet solo.",
      fullDesc: "Antila 24.4 to wybór dla żeglarzy szukających świetnych właściwości nautycznych przy zachowaniu wygody do 8 osób. Niska nadbudówka zapewnia czystą widoczność z obszernego kokpitu, a wszystkie liny sprowadzone są pod rękę sternika. W standardzie m.in. ogrzewanie, lodówka 12V, TV, radio i automatyczny prostownik.",
      prices: [400, 310, 460, 350, 400, 400, 340, 230],
      equipment: [
        "Ogrzewanie",
        "Pełna wysokość stania 1,88 m",
        "Lodówka 12V i pełny kambuz",
        "TV i radio",
        "Instalacja wody pitnej, gazowa i 12V / 230V",
        "Automatyczny prostownik i akumulator",
        "Stabilizacja i bramka do masztu",
        "Wszystkie liny w kokpicie",
        "Silnik przyczepny 4 KM"
      ]
    },
    {
      id: "phobos-25",
      name: "Phobos 25",
      category: "mid",
      categoryLabel: "7,00 – 8,20 m",
      year: "Sprawdzony model",
      berthsLabel: "8",
      maxCrew: 8,
      cabins: 1,
      length: "7,49 m",
      width: "2,86 m",
      draft: "0,34 / 1,44 m",
      cabinHeight: "1,80 m",
      sailArea: "30 m²",
      engine: "Zaburtowy",
      heating: false,
      thruster: false,
      featured: false,
      badge: "Popularny · 8 osób",
      deposit: 1000,
      images: ["./assets/phobos-25.webp"],
      shortDesc: "Stabilny i szybki jacht turystyczny dla 8-osobowej załogi ze stolikiem i prysznicem w kokpicie, lodówką, kabiną WC i pełnym kambuzem.",
      fullDesc: "Sprawdzony mazurski klasyk stoczni Dalpol Yacht. Dzięki szerokości 2,86 m i płaskiemu dnu jest bardzo stateczny i pojemny, a kadłub 7,49 m z płytkim zanurzeniem 34 cm świetnie sprawdza się przy każdej przystani. Na pokładzie tent na bom, bramka do masztu, sztywny sztag z rolerem i prysznic w kokpicie.",
      prices: [400, 310, 460, 350, 400, 400, 340, 230],
      equipment: [
        "8 miejsc do spania",
        "Prysznic i stolik w kokpicie",
        "Tent na bom",
        "Lodówka i wyposażony kambuz",
        "Kabina WC (toaleta chemiczna)",
        "Instalacja 230V, wodna i gazowa",
        "Radio CD / MP3 / USB",
        "Bramka do masztu, roler foka, lazy jack"
      ]
    },
    {
      id: "phobos-24-5",
      name: "Phobos 24.5",
      category: "mid",
      categoryLabel: "7,00 – 8,20 m",
      year: "2021",
      berthsLabel: "6+2",
      maxCrew: 8,
      cabins: 0,
      length: "7,45 m",
      width: "2,52 m",
      draft: "0,30 / 1,43 m",
      cabinHeight: "1,82 m",
      sailArea: "30 m²",
      engine: "Przyczepny",
      heating: true,
      thruster: false,
      featured: false,
      badge: "Zwinny · 2021",
      deposit: 1000,
      images: ["./assets/phobos-24-5.webp"],
      shortDesc: "Zwinny, szybki jacht z rocznika 2021 o bardzo małym zanurzeniu 30 cm, dużym kokpicie z dobrą widocznością, ogrzewaniem i lodówką.",
      fullDesc: "Phobos 24.5 łączy sportowy charakter serii Phobos z wygodnym wnętrzem dla 6–8 osób (wysokość w kabinie 1,82 m). Dzięki fałom doprowadzonym do kokpitu spokojnie poprowadzą go dwie osoby. Wyposażony w ogrzewanie, lodówkę, kabinę WC, instalację 12V/230V i prostownik.",
      prices: [400, 310, 460, 350, 400, 400, 340, 230],
      equipment: [
        "Ogrzewanie",
        "Bardzo małe zanurzenie (30 cm)",
        "Lodówka i wyposażenie kambuza",
        "Instalacja 12V / 230V + prostownik",
        "Instalacja wody pitnej i gazowa",
        "Kabina WC i radio",
        "Sztywny sztag z rolerem i lazy jack",
        "Silnik przyczepny"
      ]
    },
    {
      id: "solina-22",
      name: "Solina 22",
      category: "under7",
      categoryLabel: "Do 7,00 m",
      year: "2016",
      berthsLabel: "4",
      maxCrew: 4,
      cabins: 0,
      length: "6,75 m",
      width: "2,72 m",
      draft: "0,31 / 1,15 m",
      cabinHeight: "1,65 m",
      sailArea: "23,1 m²",
      engine: "Przyczepny",
      heating: false,
      thruster: false,
      featured: false,
      badge: "Idealny dla 2–4 osób",
      deposit: 500,
      images: ["./assets/solina-22.webp", "./assets/solina-22-2.webp"],
      shortDesc: "Zwrotny, szybki jacht dla pary lub 4-osobowej rodziny. Dwie koje podwójne, lodówka 12V, kabina WC, pełnolistwowy grot z lazy jackiem i ekonomiczna cena.",
      fullDesc: "Solina 22 daje mnóstwo żeglarskiej frajdy przy niskich kosztach czarteru. Mimo kompaktowej długości 6,75 m oferuje dwie podwójne koje (dziobową i rufową), przestronną mesę, lodówkę 12V oraz osobną kabinę WC. Intuicyjne olinowanie sprowadzone do kokpitu, bramka do masztu i sztywny sztag z rolerem ułatwiają każdy manewr.",
      prices: [300, 220, 350, 250, 300, 300, 250, 170],
      equipment: [
        "2 koje podwójne (dziobowa i rufowa)",
        "Lodówka 12V i kuchenka 2-palnikowa",
        "Kabina WC i zlewozmywak",
        "Grot pełnolistwowy z lazy jackiem",
        "Sztywny sztag z rolerem i bramka do masztu",
        "Relingi pokładowe",
        "Silnik przyczepny",
        "Niska kaucja (500 zł)"
      ]
    }
  ],

  routes: [
    {
      id: "north",
      title: "Szlak Północny — Mamry i Sztynort",
      duration: "7 dni · Spokojne zatoki i historia",
      distance: "ok. 65 km szlaku",
      summary: "Bezpośrednie wyjście z Pięknej Góry na Jezioro Kisajno, a dalej przez Łabędzi Szlak na wielkie wody Darginu i Mamr.",
      stops: [
        { day: "Dzień 1–2", place: "Piękna Góra → Jezioro Kisajno → Łabędzi Szlak", tip: "Start bez korków w kanałach Giżycka. Postój w zatoce lub na wyspach Kisajna." },
        { day: "Dzień 3–4", place: "Sztynort → Jezioro Dargin → Mamry", tip: "Kultowy port żeglarski, przejście pod mostem w Sztynorcie i otwarta woda Mamr." },
        { day: "Dzień 5–6", place: "Mamerki → Węgorzewo → Przystań", tip: "Zwiedzanie bunkrów w Mamerkach i spokojny powrót wzdłuż wschodniego brzegu Mamr." },
        { day: "Dzień 7", place: "Powrót do Yacht Port Piękna Góra (zdanie 9:00–12:00)", tip: "Tankowanie w Giżycku i spokojne podejście do portu bazowego." }
      ]
    },
    {
      id: "south",
      title: "Szlak Południowy — Mikołajki i Śniardwy",
      duration: "7–14 dni · Największe jezioro Polski",
      distance: "ok. 110 km szlaku",
      summary: "Z Pięknej Góry przez kanał na Niegocin i dalej systemem malowniczych kanałów aż na Mikołajki, Bełdany i Śniardwy.",
      stops: [
        { day: "Dzień 1–2", place: "Piękna Góra → Kanał Giżycki / Niegociński → Niegocin", tip: "Sprawdź godziny otwarcia mostu obrotowego w Giżycku lub wybierz szybki Kanał Niegociński." },
        { day: "Dzień 3–4", place: "Boczne → Jagodne → Tałty → Mikołajki", tip: "Klasyczny odcinek mazurskich kanałów (Szymoński, Mioduński, Grunwaldzki)." },
        { day: "Dzień 5–6", place: "Jezioro Śniardwy / Bełdany / Ruciane-Nida", tip: "Na Śniardwach zawsze monitoruj ostrzeżenia o wietrze i płyciznach." },
        { day: "Dzień 7+", place: "Powrót na północ do Pięknej Góry", tip: "Zaplanuj ostatni nocleg na Niegocinie lub Kisajnie blisko portu." }
      ]
    },
    {
      id: "weekend",
      title: "Weekend z Pięknej Góry — Kisajno i Dargin",
      duration: "3–4 dni · Maksimum żeglowania",
      distance: "ok. 35 km szlaku",
      summary: "Krótka pętla bez długiego płynięcia na silniku — już kilka minut po wyjściu z portu stawiasz żagle na Kisajnie.",
      stops: [
        { day: "Dzień 1", place: "Odbiór jachtu (16:00–19:00) → wieczorny hals po Kisajnie", tip: "Nocleg w Pięknej Górze lub cichej zatoce na Kisajnie." },
        { day: "Dzień 2", place: "Kisajno → Dargin → Sztynort / Harsz", tip: "Szerokie akweny z czystym wiatrem i kilkoma bezpiecznymi przystaniami." },
        { day: "Dzień 3–4", place: "Powrót wschodnim szlakiem przez Kisajno do Pięknej Góry", tip: "Zdanie jachtu w godzinach 9:00–12:00." }
      ]
    }
  ],

  faq: [
    {
      q: "W jaki sposób zarezerwować jacht w LIK Czarter?",
      a: "Wybierz interesujący jacht i termin w formularzu na stronie lub skontaktuj się telefonicznie (+48 602 736 953) albo mailowo (biuro@lik-czarter.pl). Po sprawdzeniu dostępności potwierdzamy rezerwację lub proponujemy najbliższy wolny termin albo zbliżoną jednostkę. Potwierdzeniem rezerwacji jest wpłata 30% zadatku, a pozostałą część opłacasz gotówką w dniu odbioru jachtu."
    },
    {
      q: "Z jakimi opłatami i kaucją należy się liczyć?",
      a: "Przy rezerwacji wymagany jest zadatek 30% wartości czarteru (w przypadku rezygnacji nie podlega zwrotowi). W dniu odbioru pobierana jest zwrotna kaucja: 500 zł, 1000 zł lub 2000 zł w zależności od modelu jachtu. Obowiązkowa opłata za sprzątanie wynosi 100 zł, a wynajem toalety chemicznej 30 zł (opróżnia najemca). Dla czarterów krótszych niż 7 dni doliczana jest dopłata: +20% (4 doby), +30% (3 doby) lub +40% (2 doby)."
    },
    {
      q: "Jakie rabaty mogę połączyć w sezonie 2026?",
      a: "W LIK Czarter możesz zsumować rabaty aż do 15%: po 5% za rezerwację do 31 marca, za czarter na 14 dni i więcej oraz dla stałych klientów (powyżej 3 sezonów przy czarterze minimum 7 dni)."
    },
    {
      q: "Czy potrzebuję patentu żeglarskiego?",
      a: "Dla jednostek żaglowych o długości kadłuba powyżej 7,5 m wymagany jest patent żeglarza jachtowego u jednej osoby w załodze. Jachty o długości kadłuba do 7,5 m (m.in. Solina 22, Phobos 24.5, Phobos 25, Phobos 25EX, Aquantic 25T) nie wymagają patentu według polskiego prawa — zalecamy jednak doświadczenie lub krótkie szkolenie wprowadzające. Możliwy jest również czarter ze sternikiem."
    },
    {
      q: "Gdzie i w jakich godzinach odbywa się odbiór oraz zdanie jachtu?",
      a: "Jachty odbierasz i zdajesz w Yacht Port Piękna Góra (Piękna Góra 4C k. Giżycka). Standardowe zmiany załóg odbywają się w soboty: odbiór w pierwszym dniu czarteru w godz. 16:00–19:00, a zdanie jachtu w ostatnim dniu w godz. 9:00–12:00."
    },
    {
      q: "Co znajduje się na pokładzie, a co trzeba zabrać ze sobą?",
      a: "Wszystkie jachty mają kuchenkę z pełną butlą gazową, naczynia i garnki, gaśnicę, środki ratunkowe, naładowany akumulator oraz podstawowe narzędzia. We własnym zakresie zabierz śpiwory, poduszki, prześcieradła, ręczniki, papier toaletowy oraz budżet na paliwo do silnika."
    },
    {
      q: "Czy można zabrać na rejs małe dzieci lub zwierzęta?",
      a: "Dzieci są mile widziane — zapewniamy kamizelki ratunkowe dla małych dzieci (nie posiadamy kamizelek dla niemowląt). Ze względu na standard czystości jachtów nie dopuszczamy zabierania na pokład psów, kotów ani innych zwierząt domowych."
    },
    {
      q: "Czy jachty są ubezpieczone i objęte serwisem na szlaku?",
      a: "Tak. Wszystkie jednostki mają pełne ubezpieczenie OC, AC i NW oraz wsparcie serwisu technicznego na szlaku Wielkich Jezior Mazurskich."
    }
  ]
};
