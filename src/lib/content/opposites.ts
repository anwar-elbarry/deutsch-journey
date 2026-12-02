// Gegenteile: pairs of opposites with an icon each and an example sentence using both words.
// Icons come from the Lucide pack (one consistent line style, no images to download).
import {
  AlarmClock,
  ArrowBigDown,
  ArrowBigUp,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpToLine,
  BatteryFull,
  BatteryLow,
  Bed,
  BookOpen,
  BusFront,
  ChevronsDown,
  ChevronsUp,
  CircleCheck,
  CircleX,
  Coins,
  DoorClosed,
  DoorOpen,
  Dumbbell,
  Eraser,
  Expand,
  Feather,
  Flame,
  Footprints,
  Frown,
  Gem,
  Gift,
  Hand,
  HandCoins,
  Heart,
  HeartCrack,
  Hourglass,
  House,
  Inbox,
  Lock,
  LockOpen,
  LogIn,
  LogOut,
  MapPin,
  Maximize2,
  MessageCircleQuestion,
  MessageCircleReply,
  Minimize2,
  Minus,
  Moon,
  Play,
  Plus,
  Power,
  PowerOff,
  Rabbit,
  Send,
  ShoppingCart,
  Shrink,
  Signpost,
  Smile,
  Snail,
  Snowflake,
  Sparkles,
  Sprout,
  Square,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  ThumbsDown,
  Trees,
  Trophy,
  UserMinus,
  UserPlus,
  Volume2,
  VolumeX,
  Car,
  type LucideIcon,
} from "lucide-react";

export type OppositeCategory = "verbs" | "adjectives" | "places";
export const OPPOSITE_CATEGORIES: OppositeCategory[] = ["verbs", "adjectives", "places"];

export interface OppositeWord {
  de: string;
  en: string;
  icon: LucideIcon;
}

export interface Opposite {
  id: string;
  category: OppositeCategory;
  a: OppositeWord;
  b: OppositeWord;
  example: { de: string; en: string };
}

const w = (de: string, en: string, icon: LucideIcon): OppositeWord => ({ de, en, icon });

export const OPPOSITES: Opposite[] = [
  // ---------- Verben ----------
  { id: "oeffnen", category: "verbs", a: w("öffnen", "to open", DoorOpen), b: w("schließen", "to close", DoorClosed), example: { de: "Der Laden öffnet um 8 Uhr und schließt um 20 Uhr.", en: "The shop opens at 8 am and closes at 8 pm." } },
  { id: "kaufen", category: "verbs", a: w("kaufen", "to buy", ShoppingCart), b: w("verkaufen", "to sell", HandCoins), example: { de: "Ich kaufe das Fahrrad, das mein Nachbar verkauft.", en: "I'm buying the bike my neighbour is selling." } },
  { id: "anfangen", category: "verbs", a: w("anfangen", "to start", Play), b: w("aufhören", "to stop", Square), example: { de: "Der Kurs fängt um 9 Uhr an und hört um 12 Uhr auf.", en: "The course starts at 9 and ends at 12." } },
  { id: "gewinnen", category: "verbs", a: w("gewinnen", "to win", Trophy), b: w("verlieren", "to lose", ThumbsDown), example: { de: "Gestern haben wir gewonnen, heute verlieren wir.", en: "Yesterday we won, today we're losing." } },
  { id: "geben", category: "verbs", a: w("geben", "to give", Gift), b: w("nehmen", "to take", Hand), example: { de: "Gib mir bitte das Buch. – Hier, nimm es!", en: "Please give me the book. – Here, take it!" } },
  { id: "kommen", category: "verbs", a: w("kommen", "to come", UserPlus), b: w("gehen", "to go / leave", UserMinus), example: { de: "Wann kommst du? Ich gehe um 17 Uhr.", en: "When are you coming? I'm leaving at 5 pm." } },
  { id: "einschalten", category: "verbs", a: w("einschalten", "to switch on", Power), b: w("ausschalten", "to switch off", PowerOff), example: { de: "Schalte das Licht ein, wenn du kommst, und aus, wenn du gehst.", en: "Switch the light on when you come and off when you leave." } },
  { id: "lachen", category: "verbs", a: w("lachen", "to laugh", Smile), b: w("weinen", "to cry", Frown), example: { de: "Das Baby lacht, dann weint es plötzlich.", en: "The baby laughs, then suddenly cries." } },
  { id: "einschlafen", category: "verbs", a: w("einschlafen", "to fall asleep", Bed), b: w("aufwachen", "to wake up", AlarmClock), example: { de: "Ich schlafe um 23 Uhr ein und wache um 7 Uhr auf.", en: "I fall asleep at 11 pm and wake up at 7 am." } },
  { id: "schicken", category: "verbs", a: w("schicken", "to send", Send), b: w("bekommen", "to receive", Inbox), example: { de: "Ich schicke dir eine E-Mail. Hast du sie bekommen?", en: "I'm sending you an email. Did you get it?" } },
  { id: "einsteigen", category: "verbs", a: w("einsteigen", "to get on", BusFront), b: w("aussteigen", "to get off", Footprints), example: { de: "Wir steigen in Rabat ein und in Fès aus.", en: "We get on in Rabat and get off in Fès." } },
  { id: "fragen", category: "verbs", a: w("fragen", "to ask", MessageCircleQuestion), b: w("antworten", "to answer", MessageCircleReply), example: { de: "Der Lehrer fragt, und die Schüler antworten.", en: "The teacher asks and the students answer." } },
  { id: "erinnern", category: "verbs", a: w("sich erinnern", "to remember", BookOpen), b: w("vergessen", "to forget", Eraser), example: { de: "Ich erinnere mich an seinen Namen, aber ich vergesse immer seine Nummer.", en: "I remember his name, but I always forget his number." } },
  { id: "lieben", category: "verbs", a: w("lieben", "to love", Heart), b: w("hassen", "to hate", HeartCrack), example: { de: "Ich liebe Couscous, aber ich hasse Fisch.", en: "I love couscous, but I hate fish." } },

  // ---------- Adjektive ----------
  { id: "gross", category: "adjectives", a: w("groß", "big", Maximize2), b: w("klein", "small", Minimize2), example: { de: "Das Haus ist groß, aber die Küche ist klein.", en: "The house is big, but the kitchen is small." } },
  { id: "billig", category: "adjectives", a: w("billig", "cheap", Coins), b: w("teuer", "expensive", Gem), example: { de: "Das Handy ist billig, der Laptop ist teuer.", en: "The phone is cheap, the laptop is expensive." } },
  { id: "schnell", category: "adjectives", a: w("schnell", "fast", Rabbit), b: w("langsam", "slow", Snail), example: { de: "Der Zug ist schnell, der Bus ist langsam.", en: "The train is fast, the bus is slow." } },
  { id: "einfach", category: "adjectives", a: w("einfach", "easy", Feather), b: w("schwierig", "difficult", Dumbbell), example: { de: "Die Übung ist einfach, aber die Prüfung ist schwierig.", en: "The exercise is easy, but the exam is difficult." } },
  { id: "alt", category: "adjectives", a: w("alt", "old", Hourglass), b: w("neu", "new", Sparkles), example: { de: "Mein Handy ist alt, dein Handy ist neu.", en: "My phone is old, your phone is new." } },
  { id: "heiss", category: "adjectives", a: w("heiß", "hot", Flame), b: w("kalt", "cold", Snowflake), example: { de: "Der Tee ist heiß, das Wasser ist kalt.", en: "The tea is hot, the water is cold." } },
  { id: "voll", category: "adjectives", a: w("voll", "full", BatteryFull), b: w("leer", "empty", BatteryLow), example: { de: "Heute Morgen war der Akku voll, jetzt ist er leer.", en: "This morning the battery was full, now it's empty." } },
  { id: "laut", category: "adjectives", a: w("laut", "loud", Volume2), b: w("leise", "quiet", VolumeX), example: { de: "Im Klassenzimmer ist es laut, in der Bibliothek ist es leise.", en: "It's loud in the classroom, it's quiet in the library." } },
  { id: "hell", category: "adjectives", a: w("hell", "bright", Sun), b: w("dunkel", "dark", Moon), example: { de: "Am Tag ist es hell, in der Nacht ist es dunkel.", en: "During the day it's bright, at night it's dark." } },
  { id: "frueh", category: "adjectives", a: w("früh", "early", Sunrise), b: w("spät", "late", Sunset), example: { de: "Ich stehe früh auf und gehe spät schlafen.", en: "I get up early and go to bed late." } },
  { id: "richtig", category: "adjectives", a: w("richtig", "right", CircleCheck), b: w("falsch", "wrong", CircleX), example: { de: "Die erste Antwort ist richtig, die zweite ist falsch.", en: "The first answer is right, the second is wrong." } },
  { id: "lang", category: "adjectives", a: w("lang", "long", Expand), b: w("kurz", "short", Shrink), example: { de: "Das Kabel ist zu kurz, wir brauchen ein langes Kabel.", en: "The cable is too short; we need a long cable." } },
  { id: "offen", category: "adjectives", a: w("offen", "open", LockOpen), b: w("geschlossen", "closed", Lock), example: { de: "Die Apotheke ist offen, aber die Bank ist geschlossen.", en: "The pharmacy is open, but the bank is closed." } },
  { id: "gesund", category: "adjectives", a: w("gesund", "healthy", Sprout), b: w("krank", "ill", Thermometer), example: { de: "Gestern war ich krank, heute bin ich wieder gesund.", en: "Yesterday I was ill, today I'm healthy again." } },

  // ---------- Präpositionen & Richtungen ----------
  { id: "vor", category: "places", a: w("vor", "in front of", ArrowBigUp), b: w("hinter", "behind", ArrowBigDown), example: { de: "Das Auto steht vor dem Haus, der Garten ist hinter dem Haus.", en: "The car is in front of the house; the garden is behind the house." } },
  { id: "oben", category: "places", a: w("oben", "upstairs / at the top", ArrowUpToLine), b: w("unten", "downstairs / at the bottom", ArrowDownToLine), example: { de: "Oben ist das Schlafzimmer, unten ist die Küche.", en: "Upstairs is the bedroom, downstairs is the kitchen." } },
  { id: "rein", category: "places", a: w("rein", "in", LogIn), b: w("raus", "out", LogOut), example: { de: "Komm rein! – Nein danke, ich gehe raus.", en: "Come in! – No thanks, I'm going out." } },
  { id: "links", category: "places", a: w("links", "left", ArrowLeft), b: w("rechts", "right", ArrowRight), example: { de: "Die Bank ist links, die Post ist rechts.", en: "The bank is on the left, the post office is on the right." } },
  { id: "auf", category: "places", a: w("auf", "on", ChevronsUp), b: w("unter", "under", ChevronsDown), example: { de: "Das Buch liegt auf dem Tisch, die Katze schläft unter dem Tisch.", en: "The book is on the table, the cat is sleeping under the table." } },
  { id: "nah", category: "places", a: w("nah", "near", Footprints), b: w("weit", "far", Car), example: { de: "Der Supermarkt ist nah, aber der Bahnhof ist weit.", en: "The supermarket is near, but the station is far." } },
  { id: "hier", category: "places", a: w("hier", "here", MapPin), b: w("dort", "there", Signpost), example: { de: "Ich bin hier, und mein Auto steht dort.", en: "I'm here, and my car is over there." } },
  { id: "mit", category: "places", a: w("mit", "with", Plus), b: w("ohne", "without", Minus), example: { de: "Kaffee mit Milch oder ohne Milch?", en: "Coffee with or without milk?" } },
  { id: "innen", category: "places", a: w("innen", "inside", House), b: w("außen", "outside", Trees), example: { de: "Innen ist die Wohnung modern, außen ist das Haus alt.", en: "Inside, the flat is modern; outside, the house is old." } },
];
