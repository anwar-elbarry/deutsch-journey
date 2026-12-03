// Basics: a picture dictionary for everyday words. Nouns always come with their article (and plural),
// so the article colours (der blue, die red, das green, plural orange) show on every word.

export interface Noun {
  de: string;
  en: string;
  emoji: string;
  /** Plural with article, e.g. "die Betten". Empty when there is no common plural. */
  plural?: string;
  /** The word only exists in the plural (die Eltern, die Leute). */
  pluralOnly?: boolean;
}

const n = (de: string, en: string, emoji: string, plural = ""): Noun => ({ de, en, emoji, plural });
const pl = (de: string, en: string, emoji: string): Noun => ({ de, en, emoji, pluralOnly: true });

export const COLORS: { de: string; en: string; hex: string }[] = [
  { de: "rot", en: "red", hex: "#e53935" },
  { de: "orange", en: "orange", hex: "#f28c00" },
  { de: "gelb", en: "yellow", hex: "#f7c600" },
  { de: "grün", en: "green", hex: "#2e9d48" },
  { de: "blau", en: "blue", hex: "#1e63d6" },
  { de: "lila", en: "purple", hex: "#8e44ad" },
  { de: "rosa", en: "pink", hex: "#f5a3c7" },
  { de: "braun", en: "brown", hex: "#8d5524" },
  { de: "beige", en: "beige", hex: "#e8d6b3" },
  { de: "grau", en: "grey", hex: "#9e9e9e" },
  { de: "schwarz", en: "black", hex: "#111111" },
  { de: "weiß", en: "white", hex: "#ffffff" },
];

export const W_QUESTIONS: { w: string; en: string; example: string; answer: string }[] = [
  { w: "Wer?", en: "who", example: "Wer ist das?", answer: "Das ist mein Bruder." },
  { w: "Was?", en: "what", example: "Was machst du?", answer: "Ich lerne Deutsch." },
  { w: "Wo?", en: "where", example: "Wo wohnst du?", answer: "In Rabat." },
  { w: "Wohin?", en: "where to", example: "Wohin fährst du?", answer: "Nach Berlin." },
  { w: "Woher?", en: "where from", example: "Woher kommst du?", answer: "Aus Marokko." },
  { w: "Wann?", en: "when", example: "Wann beginnt der Kurs?", answer: "Um 9 Uhr." },
  { w: "Warum?", en: "why", example: "Warum lernst du Deutsch?", answer: "Weil ich in Deutschland arbeiten möchte." },
  { w: "Wie?", en: "how", example: "Wie geht es dir?", answer: "Gut, danke." },
  { w: "Wie viel?", en: "how much", example: "Wie viel kostet das?", answer: "Zehn Euro." },
  { w: "Wie viele?", en: "how many", example: "Wie viele Geschwister hast du?", answer: "Zwei." },
  { w: "Welcher / Welche / Welches?", en: "which", example: "Welcher Bus fährt zum Bahnhof?", answer: "Die Linie 5." },
  { w: "Wen?", en: "whom (accusative)", example: "Wen besuchst du am Wochenende?", answer: "Meine Oma." },
  { w: "Wem?", en: "to whom (dative)", example: "Wem gehört das Handy?", answer: "Mir." },
];

export const NUMBERS: [number, string][] = [
  [0, "null"], [1, "eins"], [2, "zwei"], [3, "drei"], [4, "vier"], [5, "fünf"], [6, "sechs"], [7, "sieben"],
  [8, "acht"], [9, "neun"], [10, "zehn"], [11, "elf"], [12, "zwölf"], [13, "dreizehn"], [14, "vierzehn"],
  [15, "fünfzehn"], [16, "sechzehn"], [17, "siebzehn"], [18, "achtzehn"], [19, "neunzehn"], [20, "zwanzig"],
  [21, "einundzwanzig"], [30, "dreißig"], [40, "vierzig"], [50, "fünfzig"], [60, "sechzig"], [70, "siebzig"],
  [80, "achtzig"], [90, "neunzig"], [100, "hundert"], [1000, "tausend"],
];

export const DAYS = ["der Montag", "der Dienstag", "der Mittwoch", "der Donnerstag", "der Freitag", "der Samstag", "der Sonntag"];
export const MONTHS = [
  "der Januar", "der Februar", "der März", "der April", "der Mai", "der Juni",
  "der Juli", "der August", "der September", "der Oktober", "der November", "der Dezember",
];
export const SEASONS: Noun[] = [
  n("der Frühling", "spring", "🌸"),
  n("der Sommer", "summer", "☀️"),
  n("der Herbst", "autumn", "🍂"),
  n("der Winter", "winter", "❄️"),
];

/** A group of words shown as one tab: a room, a kind of food, a kind of clothes. */
export interface Room {
  id: string;
  /** The group's name, usually with its article, e.g. "das Wohnzimmer". */
  de: string;
  en: string;
  emoji: string;
  items: Noun[];
}

/** Die Wohnung, room by room. Each word appears in one room only. */
export const ROOMS: Room[] = [
  {
    id: "wohnzimmer",
    de: "das Wohnzimmer",
    en: "living room",
    emoji: "🛋️",
    items: [
      n("das Sofa", "sofa", "🛋️", "die Sofas"),
      n("der Sessel", "armchair", "💺", "die Sessel"),
      n("der Couchtisch", "coffee table", "🪵", "die Couchtische"),
      n("der Fernseher", "TV", "📺", "die Fernseher"),
      n("der Teppich", "rug, carpet", "🟫", "die Teppiche"),
      n("das Regal", "shelf", "📚", "die Regale"),
      n("die Stehlampe", "floor lamp", "💡", "die Stehlampen"),
      n("der Vorhang", "curtain", "🪟", "die Vorhänge"),
      n("das Kissen", "cushion", "🛋️", "die Kissen"),
      n("die Pflanze", "plant", "🪴", "die Pflanzen"),
      n("das Bild", "picture", "🖼️", "die Bilder"),
      n("die Uhr", "clock", "🕰️", "die Uhren"),
      n("die Kerze", "candle", "🕯️", "die Kerzen"),
    ],
  },
  {
    id: "schlafzimmer",
    de: "das Schlafzimmer",
    en: "bedroom",
    emoji: "🛏️",
    items: [
      n("das Bett", "bed", "🛏️", "die Betten"),
      n("der Kleiderschrank", "wardrobe", "🚪", "die Kleiderschränke"),
      n("der Nachttisch", "bedside table", "🗄️", "die Nachttische"),
      n("die Lampe", "lamp", "💡", "die Lampen"),
      n("das Kopfkissen", "pillow", "🛏️", "die Kopfkissen"),
      n("die Bettdecke", "duvet", "🛏️", "die Bettdecken"),
      n("die Kommode", "chest of drawers", "🗄️", "die Kommoden"),
      n("der Spiegel", "mirror", "🪞", "die Spiegel"),
      n("der Wecker", "alarm clock", "⏰", "die Wecker"),
      n("der Kleiderbügel", "clothes hanger", "👔", "die Kleiderbügel"),
    ],
  },
  {
    id: "arbeitszimmer",
    de: "das Arbeitszimmer",
    en: "study, home office",
    emoji: "🖥️",
    items: [
      n("der Schreibtisch", "desk", "🗃️", "die Schreibtische"),
      n("der Schreibtischstuhl", "desk chair", "🪑", "die Schreibtischstühle"),
      n("der Computer", "computer", "💻", "die Computer"),
      n("der Bildschirm", "screen, monitor", "🖥️", "die Bildschirme"),
      n("die Tastatur", "keyboard", "⌨️", "die Tastaturen"),
      n("die Maus", "(computer) mouse", "🖱️", "die Mäuse"),
      n("der Drucker", "printer", "🖨️", "die Drucker"),
      n("die Schreibtischlampe", "desk lamp", "💡", "die Schreibtischlampen"),
      n("das Bücherregal", "bookcase", "📚", "die Bücherregale"),
      n("der Ordner", "folder, binder", "📁", "die Ordner"),
      n("der Papierkorb", "wastepaper basket", "🗑️", "die Papierkörbe"),
      n("das Handy", "mobile phone", "📱", "die Handys"),
    ],
  },
  {
    id: "kueche",
    de: "die Küche",
    en: "kitchen",
    emoji: "🍳",
    items: [
      n("der Kühlschrank", "fridge", "🧊", "die Kühlschränke"),
      n("der Herd", "stove, cooker", "🔥", "die Herde"),
      n("der Backofen", "oven", "🔥", "die Backöfen"),
      n("die Mikrowelle", "microwave", "📦", "die Mikrowellen"),
      n("die Spülmaschine", "dishwasher", "🫧", "die Spülmaschinen"),
      n("die Spüle", "(kitchen) sink", "🚰", "die Spülen"),
      n("der Wasserkocher", "kettle", "🫖", "die Wasserkocher"),
      n("die Kaffeemaschine", "coffee machine", "☕", "die Kaffeemaschinen"),
      n("der Toaster", "toaster", "🍞", "die Toaster"),
      n("der Tisch", "table", "🪵", "die Tische"),
      n("der Stuhl", "chair", "🪑", "die Stühle"),
      n("der Topf", "pot", "🍲", "die Töpfe"),
      n("die Pfanne", "frying pan", "🍳", "die Pfannen"),
      n("der Teller", "plate", "🍽️", "die Teller"),
      n("die Tasse", "cup", "☕", "die Tassen"),
      n("das Glas", "glass", "🥛", "die Gläser"),
      n("das Messer", "knife", "🔪", "die Messer"),
      n("die Gabel", "fork", "🍴", "die Gabeln"),
      n("der Löffel", "spoon", "🥄", "die Löffel"),
    ],
  },
  {
    id: "badezimmer",
    de: "das Badezimmer",
    en: "bathroom",
    emoji: "🛁",
    items: [
      n("die Dusche", "shower", "🚿", "die Duschen"),
      n("die Badewanne", "bathtub", "🛁", "die Badewannen"),
      n("die Toilette", "toilet", "🚽", "die Toiletten"),
      n("das Waschbecken", "washbasin", "🚰", "die Waschbecken"),
      n("das Handtuch", "towel", "🧺", "die Handtücher"),
      n("die Seife", "soap", "🧼", "die Seifen"),
      n("die Zahnbürste", "toothbrush", "🪥", "die Zahnbürsten"),
      n("die Zahnpasta", "toothpaste", "🪥"),
      n("das Shampoo", "shampoo", "🧴", "die Shampoos"),
      n("der Föhn", "hair dryer", "💨", "die Föhne"),
      n("die Waschmaschine", "washing machine", "🫧", "die Waschmaschinen"),
    ],
  },
  {
    id: "flur",
    de: "der Flur",
    en: "hallway (and the whole flat)",
    emoji: "🚪",
    items: [
      n("die Tür", "door", "🚪", "die Türen"),
      n("der Schlüssel", "key", "🔑", "die Schlüssel"),
      n("die Klingel", "doorbell", "🔔", "die Klingeln"),
      n("die Garderobe", "coat rack", "🧥", "die Garderoben"),
      n("der Schuhschrank", "shoe cabinet", "👟", "die Schuhschränke"),
      n("die Treppe", "stairs", "🪜", "die Treppen"),
      n("das Fenster", "window", "🪟", "die Fenster"),
      n("die Heizung", "heating, radiator", "♨️", "die Heizungen"),
      n("die Steckdose", "socket, power outlet", "🔌", "die Steckdosen"),
      n("der Lichtschalter", "light switch", "💡", "die Lichtschalter"),
      n("der Rauchmelder", "smoke detector", "🚨", "die Rauchmelder"),
      n("der Staubsauger", "vacuum cleaner", "🧹", "die Staubsauger"),
      n("der Besen", "broom", "🧹", "die Besen"),
    ],
  },
];

/** Essen und Trinken by kind. Kitchen tools (der Topf, die Tasse …) are in the Küche room. */
export const FOOD_GROUPS: Room[] = [
  {
    id: "obst",
    de: "das Obst",
    en: "fruit",
    emoji: "🍎",
    items: [
      n("der Apfel", "apple", "🍎", "die Äpfel"),
      n("die Banane", "banana", "🍌", "die Bananen"),
      n("die Orange", "orange", "🍊", "die Orangen"),
      n("die Zitrone", "lemon", "🍋", "die Zitronen"),
      n("die Birne", "pear", "🍐", "die Birnen"),
      n("die Erdbeere", "strawberry", "🍓", "die Erdbeeren"),
      n("die Traube", "grape", "🍇", "die Trauben"),
      n("der Pfirsich", "peach", "🍑", "die Pfirsiche"),
      n("die Wassermelone", "watermelon", "🍉", "die Wassermelonen"),
      n("die Dattel", "date (fruit)", "🌴", "die Datteln"),
    ],
  },
  {
    id: "gemuese",
    de: "das Gemüse",
    en: "vegetables",
    emoji: "🥕",
    items: [
      n("die Tomate", "tomato", "🍅", "die Tomaten"),
      n("die Kartoffel", "potato", "🥔", "die Kartoffeln"),
      n("die Karotte", "carrot", "🥕", "die Karotten"),
      n("die Zwiebel", "onion", "🧅", "die Zwiebeln"),
      n("der Knoblauch", "garlic", "🧄"),
      n("die Gurke", "cucumber", "🥒", "die Gurken"),
      n("die Paprika", "pepper (vegetable)", "🫑", "die Paprikas"),
      n("der Salat", "lettuce, salad", "🥗", "die Salate"),
      n("die Aubergine", "aubergine", "🍆", "die Auberginen"),
      n("die Bohne", "bean", "🫘", "die Bohnen"),
    ],
  },
  {
    id: "fruehstueck",
    de: "das Frühstück",
    en: "breakfast",
    emoji: "🥐",
    items: [
      n("das Brot", "bread", "🍞", "die Brote"),
      n("das Brötchen", "bread roll", "🥖", "die Brötchen"),
      n("das Ei", "egg", "🥚", "die Eier"),
      n("der Käse", "cheese", "🧀"),
      n("die Butter", "butter", "🧈"),
      n("die Marmelade", "jam", "🍓", "die Marmeladen"),
      n("der Honig", "honey", "🍯"),
      n("der Joghurt", "yoghurt", "🥛", "die Joghurts"),
      n("das Müsli", "muesli, cereal", "🥣", "die Müslis"),
    ],
  },
  {
    id: "fleisch",
    de: "Fleisch & Fisch",
    en: "meat & fish",
    emoji: "🥩",
    items: [
      n("das Fleisch", "meat", "🥩"),
      n("das Hähnchen", "chicken", "🍗", "die Hähnchen"),
      n("das Rindfleisch", "beef", "🥩"),
      n("das Lammfleisch", "lamb", "🥩"),
      n("das Schweinefleisch", "pork", "🥓"),
      n("die Wurst", "sausage", "🌭", "die Würste"),
      n("der Fisch", "fish", "🐟", "die Fische"),
    ],
  },
  {
    id: "gerichte",
    de: "die Gerichte",
    en: "dishes & snacks",
    emoji: "🍝",
    items: [
      n("der Reis", "rice", "🍚"),
      n("die Nudel", "noodle (pasta)", "🍝", "die Nudeln"),
      n("die Suppe", "soup", "🍲", "die Suppen"),
      n("die Pizza", "pizza", "🍕", "die Pizzas"),
      pl("die Pommes", "chips, French fries", "🍟"),
      n("der Kuchen", "cake", "🍰", "die Kuchen"),
      n("die Schokolade", "chocolate", "🍫", "die Schokoladen"),
      n("das Eis", "ice cream", "🍨"),
    ],
  },
  {
    id: "getraenke",
    de: "die Getränke",
    en: "drinks",
    emoji: "🥤",
    items: [
      n("das Wasser", "water", "💧"),
      n("der Kaffee", "coffee", "☕"),
      n("der Tee", "tea", "🍵"),
      n("die Milch", "milk", "🥛"),
      n("der Saft", "juice", "🧃", "die Säfte"),
      n("der Kakao", "cocoa, hot chocolate", "☕"),
      n("die Cola", "cola", "🥤", "die Colas"),
    ],
  },
  {
    id: "zutaten",
    de: "die Zutaten",
    en: "ingredients for cooking",
    emoji: "🧂",
    items: [
      n("das Salz", "salt", "🧂"),
      n("der Pfeffer", "pepper (spice)", "🌶️"),
      n("der Zucker", "sugar", "🍬"),
      n("das Mehl", "flour", "🌾"),
      n("das Öl", "oil", "🫒", "die Öle"),
      n("der Essig", "vinegar", "🍶"),
    ],
  },
];

/**
 * Body parts, each with its point on the drawing (BodyOutline.tsx; coordinates of the original file).
 * `side` tells which view the point is on.
 */
export const BODY: { de: string; en: string; plural?: string; x: number; y: number; side: "front" | "back" }[] = [
  // head
  { de: "das Haar", en: "hair", plural: "die Haare", x: 196, y: 330, side: "front" },
  { de: "der Kopf", en: "head", plural: "die Köpfe", x: 160, y: 300, side: "front" },
  { de: "die Stirn", en: "forehead", plural: "die Stirnen", x: 160, y: 333, side: "front" },
  { de: "die Augenbraue", en: "eyebrow", plural: "die Augenbrauen", x: 138, y: 348, side: "front" },
  { de: "das Auge", en: "eye", plural: "die Augen", x: 183, y: 358, side: "front" },
  { de: "das Ohr", en: "ear", plural: "die Ohren", x: 124, y: 370, side: "front" },
  { de: "die Nase", en: "nose", plural: "die Nasen", x: 160, y: 376, side: "front" },
  { de: "die Wange", en: "cheek", plural: "die Wangen", x: 137, y: 383, side: "front" },
  { de: "der Zahn", en: "tooth", plural: "die Zähne", x: 161, y: 389, side: "front" },
  { de: "der Mund", en: "mouth", plural: "die Münder", x: 146, y: 393, side: "front" },
  { de: "die Lippe", en: "lip", plural: "die Lippen", x: 174, y: 398, side: "front" },
  { de: "das Kinn", en: "chin", plural: "die Kinne", x: 160, y: 413, side: "front" },
  { de: "der Hals", en: "neck", plural: "die Hälse", x: 161, y: 424, side: "front" },
  { de: "der Hinterkopf", en: "back of the head", plural: "die Hinterköpfe", x: 583, y: 318, side: "back" },
  { de: "der Nacken", en: "nape (back of the neck)", plural: "die Nacken", x: 584, y: 378, side: "back" },
  // trunk
  { de: "die Schulter", en: "shoulder", plural: "die Schultern", x: 88, y: 448, side: "front" },
  { de: "die Brust", en: "chest", plural: "die Brüste", x: 160, y: 492, side: "front" },
  { de: "der Bauch", en: "belly", plural: "die Bäuche", x: 160, y: 548, side: "front" },
  { de: "der Bauchnabel", en: "belly button", plural: "die Bauchnabel", x: 160, y: 575, side: "front" },
  { de: "die Taille", en: "waist", plural: "die Taillen", x: 102, y: 566, side: "front" },
  { de: "die Hüfte", en: "hip", plural: "die Hüften", x: 100, y: 628, side: "front" },
  { de: "das Schulterblatt", en: "shoulder blade", plural: "die Schulterblätter", x: 556, y: 455, side: "back" },
  { de: "der Rücken", en: "back", plural: "die Rücken", x: 616, y: 505, side: "back" },
  { de: "der Po", en: "bottom", plural: "die Pos", x: 614, y: 700, side: "back" },
  // arms
  { de: "der Oberarm", en: "upper arm", plural: "die Oberarme", x: 86, y: 505, side: "front" },
  { de: "der Ellbogen", en: "elbow", plural: "die Ellbogen", x: 73, y: 574, side: "front" },
  { de: "der Arm", en: "arm", plural: "die Arme", x: 242, y: 520, side: "front" },
  { de: "der Unterarm", en: "forearm", plural: "die Unterarme", x: 64, y: 620, side: "front" },
  { de: "das Handgelenk", en: "wrist", plural: "die Handgelenke", x: 58, y: 648, side: "front" },
  { de: "die Hand", en: "hand", plural: "die Hände", x: 292, y: 660, side: "front" },
  { de: "der Daumen", en: "thumb", plural: "die Daumen", x: 22, y: 663, side: "front" },
  { de: "der Finger", en: "finger", plural: "die Finger", x: 40, y: 697, side: "front" },
  // legs
  { de: "der Oberschenkel", en: "thigh", plural: "die Oberschenkel", x: 122, y: 745, side: "front" },
  { de: "das Bein", en: "leg", plural: "die Beine", x: 200, y: 775, side: "front" },
  { de: "das Knie", en: "knee", plural: "die Knie", x: 118, y: 812, side: "front" },
  { de: "die Kniekehle", en: "back of the knee", plural: "die Kniekehlen", x: 532, y: 805, side: "back" },
  { de: "das Schienbein", en: "shin", plural: "die Schienbeine", x: 113, y: 905, side: "front" },
  { de: "die Wade", en: "calf", plural: "die Waden", x: 541, y: 880, side: "back" },
  { de: "der Knöchel", en: "ankle", plural: "die Knöchel", x: 108, y: 962, side: "front" },
  { de: "die Ferse", en: "heel", plural: "die Fersen", x: 535, y: 1005, side: "back" },
  { de: "der Fuß", en: "foot", plural: "die Füße", x: 222, y: 985, side: "front" },
  { de: "der Zeh", en: "toe", plural: "die Zehen", x: 97, y: 1005, side: "front" },
];

export const CLOTHES_GROUPS: Room[] = [
  {
    id: "oberteile",
    de: "die Oberteile",
    en: "tops",
    emoji: "👕",
    items: [
      n("das T-Shirt", "T-shirt", "👕", "die T-Shirts"),
      n("das Hemd", "shirt", "👔", "die Hemden"),
      n("die Bluse", "blouse", "👚", "die Blusen"),
      n("der Pullover", "jumper, sweater", "🧶", "die Pullover"),
    ],
  },
  {
    id: "hosen",
    de: "Hosen & Röcke",
    en: "trousers & skirts",
    emoji: "👖",
    items: [
      n("die Hose", "trousers", "👖", "die Hosen"),
      n("die Jeans", "jeans", "👖", "die Jeans"),
      pl("die Shorts", "shorts", "🩳"),
      n("der Rock", "skirt", "👗", "die Röcke"),
      n("das Kleid", "dress", "👗", "die Kleider"),
    ],
  },
  {
    id: "warm",
    de: "Jacken & Mäntel",
    en: "jackets & coats",
    emoji: "🧥",
    items: [
      n("die Jacke", "jacket", "🧥", "die Jacken"),
      n("der Mantel", "coat", "🧥", "die Mäntel"),
      n("der Schal", "scarf", "🧣", "die Schals"),
      n("die Mütze", "woolly hat", "🧢", "die Mützen"),
      n("der Handschuh", "glove", "🧤", "die Handschuhe"),
      n("der Regenschirm", "umbrella", "☂️", "die Regenschirme"),
    ],
  },
  {
    id: "schuhe",
    de: "die Schuhe",
    en: "shoes",
    emoji: "👟",
    items: [
      n("der Schuh", "shoe", "👞", "die Schuhe"),
      n("der Turnschuh", "trainer, sneaker", "👟", "die Turnschuhe"),
      n("der Stiefel", "boot", "🥾", "die Stiefel"),
      n("die Sandale", "sandal", "🩴", "die Sandalen"),
      n("der Hausschuh", "slipper", "🥿", "die Hausschuhe"),
      n("die Socke", "sock", "🧦", "die Socken"),
    ],
  },
  {
    id: "arbeit",
    de: "Für die Arbeit",
    en: "for work",
    emoji: "🦺",
    items: [
      n("der Anzug", "suit", "🤵", "die Anzüge"),
      n("die Krawatte", "tie", "👔", "die Krawatten"),
      n("die Arbeitshose", "work trousers", "👖", "die Arbeitshosen"),
      n("der Schutzhelm", "hard hat", "⛑️", "die Schutzhelme"),
      n("die Schutzbrille", "safety goggles", "🥽", "die Schutzbrillen"),
      n("die Warnweste", "high-visibility vest", "🦺", "die Warnwesten"),
      n("der Sicherheitsschuh", "safety shoe", "🥾", "die Sicherheitsschuhe"),
    ],
  },
  {
    id: "accessoires",
    de: "die Accessoires",
    en: "accessories",
    emoji: "👜",
    items: [
      n("die Kappe", "cap", "🧢", "die Kappen"),
      n("der Hut", "hat", "🎩", "die Hüte"),
      n("die Brille", "glasses", "👓", "die Brillen"),
      n("die Sonnenbrille", "sunglasses", "🕶️", "die Sonnenbrillen"),
      n("der Gürtel", "belt", "🪢", "die Gürtel"),
      n("die Armbanduhr", "watch", "⌚", "die Armbanduhren"),
      n("die Tasche", "bag", "👜", "die Taschen"),
      n("der Rucksack", "backpack", "🎒", "die Rucksäcke"),
    ],
  },
];

export const PLACES: Noun[] = [
  n("der Bahnhof", "station", "🚉", "die Bahnhöfe"),
  n("die Haltestelle", "bus stop", "🚏", "die Haltestellen"),
  n("der Flughafen", "airport", "✈️", "die Flughäfen"),
  n("die Apotheke", "pharmacy", "💊", "die Apotheken"),
  n("das Krankenhaus", "hospital", "🏥", "die Krankenhäuser"),
  n("die Bank", "bank", "🏦", "die Banken"),
  n("die Post", "post office", "📮"),
  n("die Schule", "school", "🏫", "die Schulen"),
  n("der Supermarkt", "supermarket", "🛒", "die Supermärkte"),
  n("das Restaurant", "restaurant", "🍽️", "die Restaurants"),
  n("das Hotel", "hotel", "🏨", "die Hotels"),
  n("die Moschee", "mosque", "🕌", "die Moscheen"),
  n("die Kirche", "church", "⛪", "die Kirchen"),
  n("die Polizei", "police", "🚓"),
  n("der Park", "park", "🌳", "die Parks"),
  n("das Kino", "cinema", "🎬", "die Kinos"),
];

/** Directions, shown like blue road signs. `sign` is an arrow drawn with an icon in the component. */
export const DIRECTIONS: { de: string; en: string; sentence: string; sign: "left" | "right" | "straight" | "back" | "corner" | "light" | "cross" }[] = [
  { de: "links", en: "left", sentence: "Gehen Sie nach links.", sign: "left" },
  { de: "rechts", en: "right", sentence: "Biegen Sie rechts ab.", sign: "right" },
  { de: "geradeaus", en: "straight on", sentence: "Gehen Sie immer geradeaus.", sign: "straight" },
  { de: "zurück", en: "back", sentence: "Gehen Sie zurück.", sign: "back" },
  { de: "an der Ecke", en: "at the corner", sentence: "Die Apotheke ist an der Ecke.", sign: "corner" },
  { de: "an der Ampel", en: "at the traffic lights", sentence: "An der Ampel gehen Sie links.", sign: "light" },
  { de: "über die Straße", en: "across the street", sentence: "Gehen Sie über die Straße.", sign: "cross" },
];

export const JOBS: { m: string; f: string; en: string; emoji: string }[] = [
  { m: "der Elektroniker", f: "die Elektronikerin", en: "electronics technician", emoji: "⚡" },
  { m: "der Mechaniker", f: "die Mechanikerin", en: "mechanic", emoji: "🔧" },
  { m: "der Informatiker", f: "die Informatikerin", en: "IT specialist", emoji: "💻" },
  { m: "der Ingenieur", f: "die Ingenieurin", en: "engineer", emoji: "📐" },
  { m: "der Arzt", f: "die Ärztin", en: "doctor", emoji: "🩺" },
  { m: "der Lehrer", f: "die Lehrerin", en: "teacher", emoji: "🧑‍🏫" },
  { m: "der Koch", f: "die Köchin", en: "cook", emoji: "🧑‍🍳" },
  { m: "der Verkäufer", f: "die Verkäuferin", en: "shop assistant", emoji: "🛍️" },
  { m: "der Polizist", f: "die Polizistin", en: "police officer", emoji: "👮" },
  { m: "der Fahrer", f: "die Fahrerin", en: "driver", emoji: "🚚" },
  { m: "der Friseur", f: "die Friseurin", en: "hairdresser", emoji: "✂️" },
  { m: "der Pfleger", f: "die Pflegerin", en: "nurse / carer", emoji: "💉" },
];

export const WEATHER: { de: string; en: string; emoji: string }[] = [
  { de: "Die Sonne scheint.", en: "The sun is shining.", emoji: "☀️" },
  { de: "Es regnet.", en: "It's raining.", emoji: "🌧️" },
  { de: "Es schneit.", en: "It's snowing.", emoji: "❄️" },
  { de: "Es ist bewölkt.", en: "It's cloudy.", emoji: "☁️" },
  { de: "Es ist windig.", en: "It's windy.", emoji: "💨" },
  { de: "Es gibt ein Gewitter.", en: "There's a thunderstorm.", emoji: "⛈️" },
  { de: "Es ist neblig.", en: "It's foggy.", emoji: "🌫️" },
  { de: "Es ist heiß.", en: "It's hot.", emoji: "🥵" },
  { de: "Es ist kalt.", en: "It's cold.", emoji: "🥶" },
  { de: "Es sind 25 Grad.", en: "It's 25 degrees.", emoji: "🌡️" },
];

// ---------- telling the time (informal, as people say it) ----------
const HOURS = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];

/** Every accepted informal reading of a clock time (h 1–12, m in steps of 5), e.g. 3:30 → "halb vier". */
export function timeReadings(h: number, m: number): string[] {
  const hour = HOURS[h % 12 || 12];
  const next = HOURS[(h % 12) + 1];
  switch (m) {
    case 0:
      return h === 1 ? ["ein Uhr", "eins"] : [`${hour} Uhr`, hour];
    case 5:
      return [`fünf nach ${hour}`];
    case 10:
      return [`zehn nach ${hour}`];
    case 15:
      // "viertel vier" for 3:15 is regional (East and South Germany), like "dreiviertel" below.
      return [`viertel nach ${hour}`, `viertel ${next}`];
    case 20:
      return [`zwanzig nach ${hour}`, `zehn vor halb ${next}`];
    case 25:
      return [`fünf vor halb ${next}`, `fünfundzwanzig nach ${hour}`];
    case 30:
      return [`halb ${next}`];
    case 35:
      return [`fünf nach halb ${next}`, `fünfundzwanzig vor ${next}`];
    case 40:
      return [`zwanzig vor ${next}`, `zehn nach halb ${next}`];
    case 45:
      return [`viertel vor ${next}`, `dreiviertel ${next}`, `drei viertel ${next}`];
    case 50:
      return [`zehn vor ${next}`];
    case 55:
      return [`fünf vor ${next}`];
    default:
      return [];
  }
}

/** Compares a typed reading: case, "Es ist …" and punctuation don't count. */
export function readsTime(h: number, m: number, typed: string): boolean {
  const clean = typed
    .toLowerCase()
    .replace(/[.,!?]/g, "")
    .replace(/^\s*es ist\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
  return timeReadings(h, m).some((r) => r.toLowerCase() === clean);
}
