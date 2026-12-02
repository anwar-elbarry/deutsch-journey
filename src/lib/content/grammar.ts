// Grammar rules for the Grammatik page: a short cheat sheet and a 10-question test per rule.
// Written by hand (not generated) so the content is stable and checked. Explanations are in English.

export type Level = "A1" | "A2" | "B1" | "B2";
export type Topic = "cases" | "verbs" | "sentence" | "adjectives";

export type Question =
  /** Fill the gap. `answers` lists every accepted answer (compared without case and extra spaces). */
  | { id: string; type: "gap"; q: string; answers: string[]; why: string }
  /** Choose one option. */
  | { id: string; type: "choice"; q: string; options: string[]; answer: string; why: string }
  /** Put the words in order. `prefix` is shown before the words (e.g. the main clause). */
  | { id: string; type: "order"; prefix?: string; words: string[]; answers: string[]; why: string; end?: "." | "?" | "!" };

export interface GrammarRule {
  id: string;
  title: string;
  titleEn: string;
  level: Level;
  topic: Topic;
  /** The rule in 3–4 short lines. */
  summary: string[];
  table: { head: string[]; rows: string[][] };
  examples: { de: string; en: string }[];
  questions: Question[];
}

export const LEVELS: Level[] = ["A1", "A2", "B1", "B2"];
export const TOPICS: Topic[] = ["cases", "verbs", "sentence", "adjectives"];

export const GRAMMAR: GrammarRule[] = [
  // ======================= A1 =======================
  {
    id: "artikel",
    title: "Artikel: der, die, das",
    titleEn: "Articles and gender",
    level: "A1",
    topic: "cases",
    summary: [
      "Every noun has a gender: masculine (der), feminine (die) or neuter (das). In the plural it is always die.",
      "The indefinite article is ein (masculine/neuter) and eine (feminine). There is no plural form.",
      "Learn every noun with its article. The colours in this app help: der blue, die red, das green, plural orange.",
      "Some endings help: -ung, -heit, -keit, -ion → die · -chen, -lein → das.",
    ],
    table: {
      head: ["", "bestimmt (the)", "unbestimmt (a)"],
      rows: [
        ["maskulin", "der Tisch", "ein Tisch"],
        ["feminin", "die Lampe", "eine Lampe"],
        ["neutral", "das Auto", "ein Auto"],
        ["Plural", "die Autos", "– Autos"],
      ],
    },
    examples: [
      { de: "Das ist ein Tisch. Der Tisch ist neu.", en: "This is a table. The table is new." },
      { de: "Die Wohnung hat zwei Zimmer.", en: "The flat has two rooms." },
    ],
    questions: [
      { id: "1", type: "gap", q: "___ Mann heißt Tom. (der / die / das)", answers: ["der"], why: "Mann is masculine → der." },
      { id: "2", type: "gap", q: "___ Frau arbeitet in Berlin. (der / die / das)", answers: ["die"], why: "Frau is feminine → die." },
      { id: "3", type: "gap", q: "___ Kind spielt im Garten. (der / die / das)", answers: ["das"], why: "Kind is neuter → das." },
      { id: "4", type: "choice", q: "Das ist ___ Stuhl.", options: ["ein", "eine", "einen"], answer: "ein", why: "der Stuhl → ein Stuhl (after 'Das ist' the nominative is used)." },
      { id: "5", type: "choice", q: "Das ist ___ Tasche.", options: ["ein", "eine"], answer: "eine", why: "die Tasche → eine Tasche." },
      { id: "6", type: "gap", q: "___ Kinder sind laut. (der / die / das)", answers: ["die"], why: "Plural is always die." },
      { id: "7", type: "choice", q: "Ich habe ein Auto. ___ Auto ist rot.", options: ["Der", "Die", "Das"], answer: "Das", why: "das Auto: the second time you use the definite article." },
      { id: "8", type: "choice", q: "Wie heißt ___ Lehrerin?", options: ["der", "die", "das"], answer: "die", why: "-in makes the feminine form: die Lehrerin." },
      { id: "9", type: "gap", q: "Das ist ___ Buch. (ein / eine)", answers: ["ein"], why: "das Buch → ein Buch." },
      { id: "10", type: "order", words: ["neu", "Tisch", "ist", "Der"], answers: ["Der Tisch ist neu", "Neu ist der Tisch"], why: "Subject (der Tisch) – verb (ist) – the rest." },
    ],
  },
  {
    id: "praesens",
    title: "Präsens: Verben konjugieren",
    titleEn: "Present tense",
    level: "A1",
    topic: "verbs",
    summary: [
      "The verb ending changes with the person: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en.",
      "Stems ending in -t or -d add an e: du arbeitest, er arbeitet.",
      "sein and haben are irregular, and you need them all the time.",
      "Some verbs change their vowel with du and er/sie/es: fahren → du fährst, essen → er isst.",
    ],
    table: {
      head: ["", "machen", "arbeiten", "sein", "haben"],
      rows: [
        ["ich", "mache", "arbeite", "bin", "habe"],
        ["du", "machst", "arbeitest", "bist", "hast"],
        ["er/sie/es", "macht", "arbeitet", "ist", "hat"],
        ["wir", "machen", "arbeiten", "sind", "haben"],
        ["ihr", "macht", "arbeitet", "seid", "habt"],
        ["sie/Sie", "machen", "arbeiten", "sind", "haben"],
      ],
    },
    examples: [
      { de: "Ich wohne in Rabat und lerne Deutsch.", en: "I live in Rabat and I'm learning German." },
      { de: "Was machst du am Wochenende?", en: "What are you doing at the weekend?" },
    ],
    questions: [
      { id: "1", type: "gap", q: "Du ___ in Rabat. (wohnen)", answers: ["wohnst"], why: "du → -st: du wohnst." },
      { id: "2", type: "gap", q: "Er ___ in einer Werkstatt. (arbeiten)", answers: ["arbeitet"], why: "Stem ends in -t, so an e is added: er arbeitet." },
      { id: "3", type: "gap", q: "Wir ___ jeden Tag Deutsch. (lernen)", answers: ["lernen"], why: "wir → -en: wir lernen." },
      { id: "4", type: "gap", q: "Ihr ___ aus Marokko. (kommen)", answers: ["kommt"], why: "ihr → -t: ihr kommt." },
      { id: "5", type: "choice", q: "Ich ___ 21 Jahre alt.", options: ["bin", "bist", "ist"], answer: "bin", why: "sein: ich bin." },
      { id: "6", type: "choice", q: "___ du Geschwister?", options: ["Hast", "Habt", "Haben"], answer: "Hast", why: "haben: du hast." },
      { id: "7", type: "gap", q: "Sie (she) ___ Anna. (heißen)", answers: ["heißt"], why: "sie → -t: sie heißt. (With du too, only -t is added after ß: du heißt.)" },
      { id: "8", type: "choice", q: "Er ___ nach Berlin.", options: ["fährt", "fahrt", "fahrst"], answer: "fährt", why: "fahren changes a → ä with du and er: er fährt." },
      { id: "9", type: "gap", q: "Ihr ___ sehr nett. (sein)", answers: ["seid"], why: "sein: ihr seid." },
      { id: "10", type: "order", words: ["du", "wohnst", "Wo"], end: "?", answers: ["Wo wohnst du"], why: "W-question: question word – verb – subject." },
    ],
  },
  {
    id: "satzbau",
    title: "Satzbau: Verb auf Position 2",
    titleEn: "Word order: verb second",
    level: "A1",
    topic: "sentence",
    summary: [
      "In a statement the conjugated verb is always in position 2.",
      "If something else comes first (a time, a place), the subject moves behind the verb: Heute lerne ich.",
      "W-questions: question word + verb (Was machst du?). Yes/no questions start with the verb (Kommst du?).",
    ],
    table: {
      head: ["Position 1", "Position 2 (Verb)", "Rest"],
      rows: [
        ["Ich", "lerne", "heute Deutsch."],
        ["Heute", "lerne", "ich Deutsch."],
        ["Was", "lernst", "du heute?"],
        ["–", "Lernst", "du heute Deutsch?"],
      ],
    },
    examples: [
      { de: "Am Montag arbeite ich bis 18 Uhr.", en: "On Monday I work until 6 pm." },
      { de: "Wann beginnt der Kurs?", en: "When does the course start?" },
    ],
    questions: [
      { id: "1", type: "order", words: ["ich", "Heute", "arbeite"], answers: ["Heute arbeite ich", "Ich arbeite heute"], why: "The verb stays in position 2; after 'Heute' the subject follows the verb." },
      { id: "2", type: "order", words: ["gern", "du", "Spielst", "Fußball"], end: "?", answers: ["Spielst du gern Fußball", "Spielst du Fußball gern"], why: "Yes/no question: the verb comes first." },
      { id: "3", type: "choice", q: "Morgen ___ nach Berlin.", options: ["ich fahre", "fahre ich"], answer: "fahre ich", why: "Morgen is position 1, so the verb comes next, then the subject." },
      { id: "4", type: "order", words: ["Ali", "wohnt", "Wo"], end: "?", answers: ["Wo wohnt Ali"], why: "W-question: question word – verb – subject." },
      { id: "5", type: "choice", q: "Am Wochenende ___ Freunde.", options: ["ich treffe", "treffe ich"], answer: "treffe ich", why: "Time first → verb second → subject third." },
      { id: "6", type: "order", words: ["jeden Tag", "Deutsch", "Sara", "lernt"], answers: ["Sara lernt jeden Tag Deutsch", "Jeden Tag lernt Sara Deutsch", "Deutsch lernt Sara jeden Tag"], why: "Usually the subject or the time comes first (another part is possible for emphasis); the verb is always second." },
      { id: "7", type: "choice", q: "Which is a correct yes/no question?", options: ["Kommst du aus Marokko?", "Du aus Marokko kommst?", "Kommst aus Marokko du?"], answer: "Kommst du aus Marokko?", why: "Verb first, then the subject, then the rest." },
      { id: "8", type: "gap", q: "In Rabat ___ meine Familie. (wohnen)", answers: ["wohnt"], why: "'In Rabat' is position 1; the verb comes next and agrees with 'meine Familie' (sie → wohnt)." },
      { id: "9", type: "order", words: ["beginnt", "um 8 Uhr", "der Kurs"], answers: ["Der Kurs beginnt um 8 Uhr", "Um 8 Uhr beginnt der Kurs"], why: "The verb 'beginnt' is always in position 2." },
      { id: "10", type: "choice", q: "Wann ___?", options: ["der Zug kommt", "kommt der Zug"], answer: "kommt der Zug", why: "W-question: question word – verb – subject." },
    ],
  },
  {
    id: "negation",
    title: "Negation: nicht oder kein",
    titleEn: "Negation: nicht or kein",
    level: "A1",
    topic: "sentence",
    summary: [
      "kein replaces ein (or no article) before a noun: Ich habe ein Auto → Ich habe kein Auto.",
      "kein takes the endings of ein (kein, keine, keinen …) and also has a plural: keine Kinder.",
      "nicht negates everything else: verbs, adjectives, places and times, and nouns with der/die/das or mein.",
      "Whole sentence: nicht goes to the end, but BEFORE a second verb part (infinitive, Partizip, separable prefix) and before a place or direction, an adjective after sein, or a preposition phrase that belongs to the verb: Ich kann heute nicht kommen. Ich rufe dich nicht an. Ich fahre nicht nach Berlin.",
      "One part only: nicht goes just before that word: nicht teuer, nicht in Berlin, nicht heute (sondern morgen).",
    ],
    table: {
      head: ["", "bejaht (positive)", "verneint (negative)"],
      rows: [
        ["Nomen mit ein", "Ich habe ein Auto.", "Ich habe kein Auto."],
        ["Nomen ohne Artikel", "Ich habe Zeit.", "Ich habe keine Zeit."],
        ["Plural", "Ich habe Kinder.", "Ich habe keine Kinder."],
        ["Verb", "Ich arbeite heute.", "Ich arbeite heute nicht."],
        ["Modalverb", "Ich kann heute kommen.", "Ich kann heute nicht kommen."],
        ["Perfekt", "Ich habe das Buch gelesen.", "Ich habe das Buch nicht gelesen."],
        ["Trennbares Verb", "Ich rufe dich an.", "Ich rufe dich nicht an."],
        ["Adjektiv", "Das ist teuer.", "Das ist nicht teuer."],
      ],
    },
    examples: [
      { de: "Ich habe keine Geschwister.", en: "I don't have any brothers or sisters." },
      { de: "Der Kurs ist nicht schwer.", en: "The course isn't difficult." },
    ],
    questions: [
      { id: "1", type: "choice", q: "Ich habe ___ Auto.", options: ["nicht", "kein", "keine"], answer: "kein", why: "Noun with ein → kein (das Auto → kein Auto)." },
      { id: "2", type: "choice", q: "Das ist ___ teuer.", options: ["nicht", "kein", "keine"], answer: "nicht", why: "An adjective is negated with nicht." },
      { id: "3", type: "choice", q: "Er hat ___ Zeit.", options: ["keine", "kein", "nicht"], answer: "keine", why: "Noun without article → kein-; die Zeit → keine Zeit." },
      { id: "4", type: "choice", q: "Ich komme heute ___.", options: ["nicht", "kein"], answer: "nicht", why: "A verb is negated with nicht, at the end." },
      { id: "5", type: "gap", q: "Wir haben ___ Kinder. (kein)", answers: ["keine"], why: "Plural → keine." },
      { id: "6", type: "gap", q: "Das ist ___ Problem. (kein)", answers: ["kein"], why: "das Problem → kein Problem." },
      { id: "7", type: "choice", q: "Ich habe ___ Bruder.", options: ["kein", "keinen", "keine"], answer: "keinen", why: "der Bruder is the object (accusative) → keinen." },
      { id: "8", type: "gap", q: "Sie wohnt ___ in Berlin. (nicht / kein)", answers: ["nicht"], why: "A place is negated with nicht, before the place." },
      { id: "9", type: "order", words: ["heute", "nicht", "arbeite", "Ich"], answers: ["Ich arbeite heute nicht", "Heute arbeite ich nicht"], why: "nicht negates the whole sentence: with a one-part verb it goes to the end." },
      { id: "10", type: "choice", q: "Ist das dein Handy? – Nein, das ist ___ Handy.", options: ["nicht mein", "kein mein", "keine"], answer: "nicht mein", why: "With mein/dein you use nicht: nicht mein Handy." },
    ],
  },
  {
    id: "akkusativ",
    title: "Akkusativ",
    titleEn: "Accusative (direct object)",
    level: "A1",
    topic: "cases",
    summary: [
      "The accusative is the direct object: what you have, see, buy, need, look for…",
      "Only the masculine changes: der → den, ein → einen, kein → keinen.",
      "Feminine, neuter and plural look the same as the nominative.",
      "Typical verbs: haben, sehen, kaufen, brauchen, suchen, essen, trinken, and 'es gibt'.",
    ],
    table: {
      head: ["", "Nominativ", "Akkusativ"],
      rows: [
        ["maskulin", "der / ein Tisch", "den / einen Tisch"],
        ["feminin", "die / eine Lampe", "die / eine Lampe"],
        ["neutral", "das / ein Auto", "das / ein Auto"],
        ["Plural", "die Autos", "die Autos"],
      ],
    },
    examples: [
      { de: "Ich kaufe einen Tisch.", en: "I'm buying a table." },
      { de: "Siehst du den Bus?", en: "Do you see the bus?" },
    ],
    questions: [
      { id: "1", type: "gap", q: "Ich habe ___ Bruder. (ein)", answers: ["einen"], why: "der Bruder is the object of haben → einen." },
      { id: "2", type: "gap", q: "Wir kaufen ___ Kühlschrank. (der)", answers: ["den"], why: "der Kühlschrank as object → den." },
      { id: "3", type: "choice", q: "Ich brauche ___ Lampe.", options: ["einen", "eine", "ein"], answer: "eine", why: "Feminine doesn't change: eine Lampe." },
      { id: "4", type: "choice", q: "Siehst du ___ Auto?", options: ["den", "das", "dem"], answer: "das", why: "Neuter doesn't change: das Auto." },
      { id: "5", type: "gap", q: "Es gibt hier ___ Supermarkt. (kein)", answers: ["keinen"], why: "'es gibt' takes the accusative: der Supermarkt → keinen Supermarkt." },
      { id: "6", type: "choice", q: "___ Mann kommt aus Spanien.", options: ["Der", "Den"], answer: "Der", why: "Here the man is the subject → nominative der." },
      { id: "7", type: "choice", q: "Ich suche ___ Schlüssel.", options: ["der", "den", "dem"], answer: "den", why: "der Schlüssel as object → den." },
      { id: "8", type: "gap", q: "Er trinkt ___ Kaffee. (ein)", answers: ["einen"], why: "der Kaffee as object → einen." },
      { id: "9", type: "choice", q: "Kennst du ___ Lehrer?", options: ["der", "den"], answer: "den", why: "der Lehrer as object → den." },
      { id: "10", type: "order", words: ["Hund", "habe", "einen", "Ich"], answers: ["Ich habe einen Hund", "Einen Hund habe ich"], why: "der Hund as object → einen Hund." },
    ],
  },
  {
    id: "modalverben",
    title: "Modalverben",
    titleEn: "Modal verbs",
    level: "A1",
    topic: "verbs",
    summary: [
      "können (can), müssen (must), wollen (want), möchten (would like), dürfen (may), sollen (should).",
      "The modal verb is conjugated in position 2; the main verb goes to the end, in the infinitive.",
      "ich and er/sie/es have the same form, without -t: ich kann, er kann.",
    ],
    table: {
      head: ["", "können", "müssen", "wollen", "möchten"],
      rows: [
        ["ich", "kann", "muss", "will", "möchte"],
        ["du", "kannst", "musst", "willst", "möchtest"],
        ["er/sie/es", "kann", "muss", "will", "möchte"],
        ["wir", "können", "müssen", "wollen", "möchten"],
        ["ihr", "könnt", "müsst", "wollt", "möchtet"],
        ["sie/Sie", "können", "müssen", "wollen", "möchten"],
      ],
    },
    examples: [
      { de: "Ich kann gut schwimmen.", en: "I can swim well." },
      { de: "Wir müssen morgen früh aufstehen.", en: "We have to get up early tomorrow." },
    ],
    questions: [
      { id: "1", type: "gap", q: "Ich ___ gut kochen. (können)", answers: ["kann"], why: "ich kann (no ending)." },
      { id: "2", type: "gap", q: "Du ___ heute arbeiten. (müssen)", answers: ["musst"], why: "du musst." },
      { id: "3", type: "choice", q: "Er ___ Deutsch lernen.", options: ["will", "wollt", "willt"], answer: "will", why: "er will (same as ich will)." },
      { id: "4", type: "order", words: ["schwimmen", "nicht", "kann", "Ich"], answers: ["Ich kann nicht schwimmen", "Schwimmen kann ich nicht"], why: "Modal verb in position 2, infinitive at the end." },
      { id: "5", type: "choice", q: "Hier ___ man nicht rauchen.", options: ["darf", "dürft", "darfst"], answer: "darf", why: "man → like er: man darf." },
      { id: "6", type: "gap", q: "___ du einen Tee? (möchten)", answers: ["möchtest"], why: "du möchtest." },
      { id: "7", type: "choice", q: "Wir müssen morgen ___.", options: ["arbeiten", "arbeitet", "arbeite"], answer: "arbeiten", why: "The main verb stays in the infinitive at the end." },
      { id: "8", type: "order", words: ["helfen", "mir", "du", "Kannst"], end: "?", answers: ["Kannst du mir helfen"], why: "Question: modal verb first, infinitive at the end." },
      { id: "9", type: "gap", q: "Ihr ___ mehr lernen. (sollen)", answers: ["sollt"], why: "ihr sollt." },
      { id: "10", type: "choice", q: "Which is correct?", options: ["Ich muss gehe jetzt.", "Ich muss jetzt gehen.", "Ich jetzt muss gehen."], answer: "Ich muss jetzt gehen.", why: "muss in position 2, gehen (infinitive) at the end." },
    ],
  },
  {
    id: "trennbare-verben",
    title: "Trennbare Verben",
    titleEn: "Separable verbs",
    level: "A1",
    topic: "verbs",
    summary: [
      "Many verbs have a prefix that moves to the end of the sentence: aufstehen → Ich stehe um 7 Uhr auf.",
      "Common prefixes: an, auf, aus, ein, mit, zu, zurück, fern, ab.",
      "With a modal verb the verb stays in one piece at the end: Ich muss früh aufstehen.",
      "The stress is on the prefix: AUFstehen, ANrufen.",
    ],
    table: {
      head: ["Infinitiv", "Satz"],
      rows: [
        ["aufstehen", "Ich stehe um 7 Uhr auf."],
        ["anfangen", "Der Kurs fängt um 9 Uhr an."],
        ["einkaufen", "Wir kaufen heute ein."],
        ["anrufen", "Ruf mich morgen an!"],
        ["fernsehen", "Er sieht am Abend fern."],
      ],
    },
    examples: [
      { de: "Ich rufe dich später an.", en: "I'll call you later." },
      { de: "Wann fängt die Arbeit an?", en: "When does work start?" },
    ],
    questions: [
      { id: "1", type: "order", words: ["stehe", "auf", "um 6 Uhr", "Ich"], answers: ["Ich stehe um 6 Uhr auf", "Um 6 Uhr stehe ich auf"], why: "aufstehen: 'stehe' in position 2, 'auf' at the end." },
      { id: "2", type: "gap", q: "Der Film fängt um 20 Uhr ___. (anfangen)", answers: ["an"], why: "The prefix an goes to the end." },
      { id: "3", type: "choice", q: "Wir ___ am Samstag ein.", options: ["kaufen", "einkaufen", "kauft"], answer: "kaufen", why: "einkaufen: wir kaufen … ein." },
      { id: "4", type: "gap", q: "Wann stehst du ___? (aufstehen)", answers: ["auf"], why: "In a question too, the prefix goes to the end." },
      { id: "5", type: "choice", q: "Ich muss morgen früh ___.", options: ["aufstehen", "stehe auf", "auf stehen"], answer: "aufstehen", why: "With a modal verb the separable verb stays together at the end." },
      { id: "6", type: "order", words: ["an", "bitte", "mich", "Ruf"], end: "!", answers: ["Ruf mich bitte an", "Bitte ruf mich an"], why: "Imperative of anrufen: Ruf … an." },
      { id: "7", type: "gap", q: "Er sieht jeden Abend ___. (fernsehen)", answers: ["fern"], why: "fernsehen: er sieht … fern." },
      { id: "8", type: "choice", q: "Der Zug kommt um 10 Uhr ___.", options: ["an", "mit", "auf"], answer: "an", why: "ankommen = to arrive." },
      { id: "9", type: "choice", q: "Kommst du ___? Wir gehen ins Kino.", options: ["mit", "an", "ein"], answer: "mit", why: "mitkommen = to come along." },
      { id: "10", type: "gap", q: "Ich ___ dich heute Abend an. (anrufen)", answers: ["rufe"], why: "anrufen: ich rufe … an." },
    ],
  },

  // ======================= A2 =======================
  {
    id: "dativ",
    title: "Dativ",
    titleEn: "Dative (indirect object)",
    level: "A2",
    topic: "cases",
    summary: [
      "The dative is the indirect object: to whom / for whom. Ich gebe dem Kind ein Buch.",
      "It always follows mit, nach, bei, seit, von, zu, aus, gegenüber.",
      "Verbs with dative: helfen, danken, gefallen, gehören, antworten.",
      "Articles: dem (masculine and neuter), der (feminine), den + -n on the noun (plural; not if the plural already ends in -n or -s: den Frauen, den Autos).",
    ],
    table: {
      head: ["", "Nominativ", "Dativ"],
      rows: [
        ["maskulin", "der / ein Mann", "dem / einem Mann"],
        ["feminin", "die / eine Frau", "der / einer Frau"],
        ["neutral", "das / ein Kind", "dem / einem Kind"],
        ["Plural", "die Kinder", "den Kindern"],
        ["Pronomen", "ich, du, er, sie", "mir, dir, ihm, ihr"],
      ],
    },
    examples: [
      { de: "Ich fahre mit dem Bus zur Arbeit.", en: "I go to work by bus." },
      { de: "Kannst du mir helfen?", en: "Can you help me?" },
    ],
    questions: [
      { id: "1", type: "gap", q: "Ich fahre mit ___ Zug. (der)", answers: ["dem"], why: "mit + dative; der Zug → dem Zug." },
      { id: "2", type: "gap", q: "Er wohnt bei ___ Eltern. (seine)", answers: ["seinen"], why: "bei + dative plural → seinen Eltern." },
      { id: "3", type: "choice", q: "Ich helfe ___ Frau.", options: ["die", "der", "den"], answer: "der", why: "helfen + dative; die Frau → der Frau." },
      { id: "4", type: "choice", q: "Wir gehen zu ___ Arzt.", options: ["den", "dem", "der"], answer: "dem", why: "zu + dative; der Arzt → dem Arzt (zum Arzt)." },
      { id: "5", type: "gap", q: "Das Buch gehört ___ Kind. (das)", answers: ["dem"], why: "gehören + dative; das Kind → dem Kind." },
      { id: "6", type: "choice", q: "Seit ___ Jahr lerne ich Deutsch.", options: ["ein", "einem", "einen"], answer: "einem", why: "seit + dative; das Jahr → einem Jahr." },
      { id: "7", type: "choice", q: "Ich komme aus ___ Türkei.", options: ["die", "der", "dem"], answer: "der", why: "aus + dative; die Türkei → der Türkei." },
      { id: "8", type: "gap", q: "Ich danke ___. (du)", answers: ["dir"], why: "danken + dative; du → dir." },
      { id: "9", type: "choice", q: "Wir spielen mit ___ Kindern.", options: ["die", "den", "dem"], answer: "den", why: "Dative plural: den Kindern." },
      { id: "10", type: "order", words: ["dem Lehrer", "gebe", "das Heft", "Ich"], answers: ["Ich gebe dem Lehrer das Heft", "Ich gebe das Heft dem Lehrer", "Dem Lehrer gebe ich das Heft", "Das Heft gebe ich dem Lehrer"], why: "Usually the dative (to whom) comes before the accusative (what), but other orders are possible." },
    ],
  },
  {
    id: "perfekt",
    title: "Perfekt",
    titleEn: "Past tense in speech (Perfekt)",
    level: "A2",
    topic: "verbs",
    summary: [
      "The Perfekt is the normal past tense when speaking: haben or sein (position 2) + Partizip II (end).",
      "Most verbs use haben. sein is for movement from A to B (gehen, fahren, kommen), change of state (aufstehen, einschlafen), and sein, bleiben.",
      "Regular verbs: ge…t (gemacht). Irregular verbs: ge…en (geschrieben). Separable verbs put ge- after the prefix (aufgestanden). No ge- for verbs on -ieren (studiert) or with be-, ver-, er-, ent-, emp-, zer- (besucht, verstanden).",
    ],
    table: {
      head: ["Infinitiv", "Hilfsverb", "Partizip II"],
      rows: [
        ["machen", "haben", "gemacht"],
        ["arbeiten", "haben", "gearbeitet"],
        ["schreiben", "haben", "geschrieben"],
        ["fahren", "sein", "gefahren"],
        ["aufstehen", "sein", "aufgestanden"],
        ["studieren", "haben", "studiert"],
      ],
    },
    examples: [
      { de: "Ich habe gestern viel gearbeitet.", en: "I worked a lot yesterday." },
      { de: "Wir sind nach Berlin gefahren.", en: "We went to Berlin." },
    ],
    questions: [
      { id: "1", type: "choice", q: "Ich ___ gestern Fußball gespielt.", options: ["habe", "bin"], answer: "habe", why: "spielen is not movement or change → haben." },
      { id: "2", type: "choice", q: "Er ___ nach Hamburg gefahren.", options: ["hat", "ist"], answer: "ist", why: "fahren is movement from A to B → sein." },
      { id: "3", type: "gap", q: "Wir haben Pizza ___. (essen)", answers: ["gegessen"], why: "essen is irregular: gegessen." },
      { id: "4", type: "gap", q: "Hast du die E-Mail ___? (schreiben)", answers: ["geschrieben"], why: "schreiben is irregular: geschrieben." },
      { id: "5", type: "choice", q: "Sie ___ um 6 Uhr aufgestanden.", options: ["hat", "ist"], answer: "ist", why: "aufstehen is a change of state → sein." },
      { id: "6", type: "gap", q: "Ich habe in Rabat ___. (studieren)", answers: ["studiert"], why: "Verbs on -ieren have no ge-: studiert." },
      { id: "7", type: "choice", q: "Wann ___ ihr angekommen?", options: ["habt", "seid"], answer: "seid", why: "ankommen is movement → sein; ihr seid." },
      { id: "8", type: "gap", q: "Was hast du am Wochenende ___? (machen)", answers: ["gemacht"], why: "Regular verb: ge-mach-t." },
      { id: "9", type: "order", words: ["gelernt", "habe", "Deutsch", "gestern", "Ich"], answers: ["Ich habe gestern Deutsch gelernt", "Gestern habe ich Deutsch gelernt", "Deutsch habe ich gestern gelernt"], why: "haben in position 2, Partizip II at the end." },
      { id: "10", type: "choice", q: "Sie ___ zwei Wochen in Spanien geblieben.", options: ["hat", "ist"], answer: "ist", why: "bleiben always takes sein." },
    ],
  },
  {
    id: "wechselpraepositionen",
    title: "Wechselpräpositionen",
    titleEn: "Two-way prepositions",
    level: "A2",
    topic: "cases",
    summary: [
      "in, an, auf, über, unter, vor, hinter, neben, zwischen take the accusative or the dative.",
      "Movement to a place (Wohin?) → accusative: Ich lege das Buch auf den Tisch.",
      "Position (Wo?) → dative: Das Buch liegt auf dem Tisch.",
      "Verb pairs: legen/liegen, stellen/stehen, setzen/sitzen, hängen (moving) / hängen (position).",
    ],
    table: {
      head: ["", "Wohin? (Akkusativ)", "Wo? (Dativ)"],
      rows: [
        ["der Tisch", "auf den Tisch", "auf dem Tisch"],
        ["die Wand", "an die Wand", "an der Wand"],
        ["das Zimmer", "ins (in das) Zimmer", "im (in dem) Zimmer"],
      ],
    },
    examples: [
      { de: "Ich hänge das Bild an die Wand.", en: "I'm hanging the picture on the wall." },
      { de: "Das Bild hängt an der Wand.", en: "The picture is hanging on the wall." },
    ],
    questions: [
      { id: "1", type: "choice", q: "Ich gehe in ___ Küche.", options: ["die", "der"], answer: "die", why: "Movement (Wohin?) → accusative: die Küche." },
      { id: "2", type: "choice", q: "Ich bin in ___ Küche.", options: ["die", "der"], answer: "der", why: "Position (Wo?) → dative: der Küche." },
      { id: "3", type: "gap", q: "Das Handy liegt auf ___ Tisch. (der)", answers: ["dem"], why: "liegen = position → dative: dem Tisch." },
      { id: "4", type: "gap", q: "Ich lege das Handy auf ___ Tisch. (der)", answers: ["den"], why: "legen = movement → accusative: den Tisch." },
      { id: "5", type: "choice", q: "Die Katze sitzt unter ___ Bett.", options: ["das", "dem"], answer: "dem", why: "sitzen = position → dative: dem Bett." },
      { id: "6", type: "choice", q: "Wohin fahrt ihr? – Wir fahren in ___ Stadt.", options: ["die", "der"], answer: "die", why: "Wohin? (direction) → accusative: die Stadt. Movement inside a place takes the dative: Wir laufen im Park." },
      { id: "7", type: "choice", q: "Er stellt die Flasche in ___ Kühlschrank.", options: ["den", "dem"], answer: "den", why: "stellen = movement → accusative: den Kühlschrank." },
      { id: "8", type: "gap", q: "Das Auto steht vor ___ Haus. (das)", answers: ["dem"], why: "stehen = position → dative: dem Haus." },
      { id: "9", type: "choice", q: "Wohin gehst du? – ___", options: ["Ins Kino.", "Im Kino."], answer: "Ins Kino.", why: "Wohin? → accusative: in das = ins." },
      { id: "10", type: "choice", q: "Der Schrank steht zwischen ___.", options: ["dem Fenster und der Tür", "das Fenster und die Tür"], answer: "dem Fenster und der Tür", why: "stehen = position → dative for both nouns." },
    ],
  },
  {
    id: "nebensaetze",
    title: "Nebensätze: weil, dass, wenn, ob",
    titleEn: "Subordinate clauses",
    level: "A2",
    topic: "sentence",
    summary: [
      "After weil (because), dass (that), wenn (if/when) and ob (whether) the conjugated verb goes to the END. A separable verb joins up again: …, weil ich früh aufstehe.",
      "A comma separates the two clauses.",
      "If the subordinate clause comes first, the main clause starts with its verb: Wenn ich Zeit habe, komme ich.",
    ],
    table: {
      head: ["Hauptsatz", "Nebensatz (Verb am Ende)"],
      rows: [
        ["Ich lerne Deutsch,", "weil ich in Deutschland arbeiten möchte."],
        ["Ich glaube,", "dass der Kurs gut ist."],
        ["Ich komme mit,", "wenn ich Zeit habe."],
        ["Weißt du,", "ob er heute kommt?"],
      ],
    },
    examples: [
      { de: "Ich bleibe zu Hause, weil ich krank bin.", en: "I'm staying at home because I'm ill." },
      { de: "Ich hoffe, dass du kommst.", en: "I hope (that) you come." },
    ],
    questions: [
      { id: "1", type: "order", prefix: "Ich gehe schlafen,", words: ["bin", "müde", "weil", "ich"], answers: ["weil ich müde bin"], why: "After weil the verb (bin) goes to the end." },
      { id: "2", type: "choice", q: "Ich lerne Deutsch, weil ich in Deutschland ___.", options: ["arbeiten möchte", "möchte arbeiten"], answer: "arbeiten möchte", why: "The conjugated verb (möchte) is the very last word." },
      { id: "3", type: "choice", q: "Ich weiß, dass er morgen ___.", options: ["kommt", "kommen", "kommt er"], answer: "kommt", why: "After dass the verb goes to the end." },
      { id: "4", type: "order", prefix: "Er sagt,", words: ["schmeckt", "gut", "das Essen", "dass"], answers: ["dass das Essen gut schmeckt"], why: "dass + subject + rest + verb at the end." },
      { id: "5", type: "choice", q: "___ ich Zeit habe, rufe ich dich an.", options: ["Wenn", "Ob", "Dass"], answer: "Wenn", why: "wenn = if/when (a condition)." },
      { id: "6", type: "choice", q: "Ich frage mich, ___ der Bus schon weg ist.", options: ["ob", "dass", "weil"], answer: "ob", why: "Indirect yes/no question → ob." },
      { id: "7", type: "order", prefix: "Ich bin froh,", words: ["hast", "bestanden", "die Prüfung", "du", "dass"], answers: ["dass du die Prüfung bestanden hast"], why: "Perfekt in a subordinate clause: Partizip, then haben at the very end." },
      { id: "8", type: "choice", q: "Wenn es regnet, ___", options: ["bleibe ich zu Hause.", "ich bleibe zu Hause."], answer: "bleibe ich zu Hause.", why: "The subordinate clause is position 1, so the main clause starts with the verb." },
      { id: "9", type: "choice", q: "Ich kann nicht kommen, ___ ich arbeiten muss.", options: ["weil", "dass", "ob"], answer: "weil", why: "A reason → weil." },
      { id: "10", type: "order", prefix: "Ich glaube,", words: ["geschlossen", "die Bank", "ist", "heute", "dass"], answers: ["dass die Bank heute geschlossen ist", "dass heute die Bank geschlossen ist"], why: "After dass the verb (ist) goes to the end." },
    ],
  },
  {
    id: "komparativ",
    title: "Komparativ und Superlativ",
    titleEn: "Comparison",
    level: "A2",
    topic: "adjectives",
    summary: [
      "Comparative: adjective + -er + als: Der Zug ist schneller als der Bus.",
      "Superlative: am + adjective + -sten: am schnellsten (after -t, -d, -s, -z, -sch: -esten: am ältesten). Same level: so … wie.",
      "Many short adjectives add an umlaut: alt → älter, groß → größer, kalt → kälter.",
      "Irregular: gut – besser – am besten · viel – mehr – am meisten · gern – lieber – am liebsten.",
    ],
    table: {
      head: ["Grundform", "Komparativ", "Superlativ"],
      rows: [
        ["schnell", "schneller", "am schnellsten"],
        ["alt", "älter", "am ältesten"],
        ["groß", "größer", "am größten"],
        ["gut", "besser", "am besten"],
        ["viel", "mehr", "am meisten"],
        ["gern", "lieber", "am liebsten"],
      ],
    },
    examples: [
      { de: "Berlin ist größer als Hamburg.", en: "Berlin is bigger than Hamburg." },
      { de: "Ich trinke lieber Tee als Kaffee.", en: "I prefer tea to coffee." },
    ],
    questions: [
      { id: "1", type: "gap", q: "Der Zug ist ___ als das Auto. (schnell)", answers: ["schneller"], why: "Comparative: schnell + er." },
      { id: "2", type: "choice", q: "Mein Bruder ist älter ___ ich.", options: ["als", "wie", "dann"], answer: "als", why: "Comparative + als." },
      { id: "3", type: "choice", q: "Sie ist so groß ___ ihre Mutter.", options: ["wie", "als"], answer: "wie", why: "Same level: so … wie." },
      { id: "4", type: "gap", q: "Das Wetter ist heute ___ als gestern. (gut)", answers: ["besser"], why: "gut → besser (irregular)." },
      { id: "5", type: "gap", q: "Ich trinke ___ Tee als Kaffee. (gern)", answers: ["lieber"], why: "gern → lieber (irregular)." },
      { id: "6", type: "choice", q: "Wer läuft am ___?", options: ["schnellsten", "schneller", "schnellste"], answer: "schnellsten", why: "Superlative: am + -sten." },
      { id: "7", type: "gap", q: "Rabat ist ___ als Casablanca. (klein)", answers: ["kleiner"], why: "Comparative: klein + er." },
      { id: "8", type: "choice", q: "Im Winter ist es ___ als im Sommer.", options: ["kälter", "kalter", "mehr kalt"], answer: "kälter", why: "kalt adds an umlaut: kälter." },
      { id: "9", type: "gap", q: "Am ___ esse ich Couscous. (gern)", answers: ["liebsten"], why: "gern → am liebsten." },
      { id: "10", type: "choice", q: "Er arbeitet ___ als ich.", options: ["mehr", "viel", "meisten"], answer: "mehr", why: "viel → mehr (irregular)." },
    ],
  },

  // ======================= B1 =======================
  {
    id: "relativsaetze",
    title: "Relativsätze",
    titleEn: "Relative clauses",
    level: "B1",
    topic: "sentence",
    summary: [
      "A relative clause describes a noun: Das ist der Mann, der neben mir wohnt.",
      "The relative pronoun takes the gender and number of the noun, and the case of its role in the relative clause.",
      "The verb goes to the end. Most forms are like der/die/das; the dative plural is denen.",
    ],
    table: {
      head: ["", "Nominativ", "Akkusativ", "Dativ"],
      rows: [
        ["maskulin", "der", "den", "dem"],
        ["feminin", "die", "die", "der"],
        ["neutral", "das", "das", "dem"],
        ["Plural", "die", "die", "denen"],
      ],
    },
    examples: [
      { de: "Das ist das Buch, das ich gekauft habe.", en: "That's the book (that) I bought." },
      { de: "Die Kollegin, der ich geholfen habe, ist sehr nett.", en: "The colleague I helped is very nice." },
    ],
    questions: [
      { id: "1", type: "choice", q: "Das ist der Mann, ___ in Berlin wohnt.", options: ["der", "den", "dem"], answer: "der", why: "He is the subject of 'wohnt' → nominative: der." },
      { id: "2", type: "choice", q: "Das ist der Mann, ___ ich gestern gesehen habe.", options: ["der", "den", "dem"], answer: "den", why: "He is the object of 'sehen' → accusative: den." },
      { id: "3", type: "choice", q: "Die Frau, ___ ich helfe, heißt Lena.", options: ["die", "der", "denen"], answer: "der", why: "helfen + dative; feminine → der." },
      { id: "4", type: "gap", q: "Das Auto, ___ dort steht, ist neu.", answers: ["das", "welches"], why: "Neuter subject → das." },
      { id: "5", type: "choice", q: "Die Kinder, mit ___ ich spiele, sind laut.", options: ["die", "denen", "den"], answer: "denen", why: "mit + dative plural → denen." },
      { id: "6", type: "gap", q: "Der Kollege, ___ ich das Buch gegeben habe, ist krank.", answers: ["dem", "welchem"], why: "geben: to whom → dative masculine: dem." },
      { id: "7", type: "choice", q: "Wie heißt das Restaurant, ___ du so magst?", options: ["das", "dem", "den"], answer: "das", why: "Object of 'mögen', neuter → das." },
      { id: "8", type: "order", prefix: "Das ist die Firma,", words: ["sucht", "Elektroniker", "die"], answers: ["die Elektroniker sucht"], why: "Relative pronoun first, verb at the end." },
      { id: "9", type: "choice", q: "Die Stadt, in ___ ich wohne, ist schön.", options: ["die", "der", "das"], answer: "der", why: "in + position (Wo?) → dative feminine: der." },
      { id: "10", type: "order", prefix: "Ich habe einen Freund,", words: ["spricht", "Deutsch", "sehr gut", "der"], answers: ["der sehr gut Deutsch spricht", "der Deutsch sehr gut spricht"], why: "der (subject) … verb at the end." },
    ],
  },
  {
    id: "passiv",
    title: "Passiv",
    titleEn: "Passive voice",
    level: "B1",
    topic: "verbs",
    summary: [
      "The passive puts the action in focus, not the person: Das Haus wird gebaut.",
      "Form: werden (conjugated, position 2) + Partizip II (end). Past: wurde + Partizip II.",
      "The person who does it can be added with von + dative: Die Lampe wird vom Elektriker installiert.",
      "Very common in technical texts, instructions and work reports.",
    ],
    table: {
      head: ["", "Präsens", "Präteritum"],
      rows: [
        ["ich", "werde … repariert", "wurde … repariert"],
        ["du", "wirst … repariert", "wurdest … repariert"],
        ["er/sie/es", "wird … repariert", "wurde … repariert"],
        ["wir", "werden … repariert", "wurden … repariert"],
        ["ihr", "werdet … repariert", "wurdet … repariert"],
        ["sie/Sie", "werden … repariert", "wurden … repariert"],
      ],
    },
    examples: [
      { de: "Das Kabel wird gewechselt.", en: "The cable is being replaced." },
      { de: "Die Brücke wurde 1990 gebaut.", en: "The bridge was built in 1990." },
    ],
    questions: [
      { id: "1", type: "choice", q: "Das Auto ___ repariert.", options: ["wird", "werden", "werdet"], answer: "wird", why: "Present passive: wird + Partizip II." },
      { id: "2", type: "gap", q: "Die Briefe ___ heute geschickt. (werden)", answers: ["werden"], why: "Plural subject → werden." },
      { id: "3", type: "gap", q: "Hier wird Deutsch ___. (sprechen)", answers: ["gesprochen"], why: "Partizip II of sprechen: gesprochen." },
      { id: "4", type: "choice", q: "Das Haus ___ 1950 gebaut.", options: ["wurde", "wird", "würde"], answer: "wurde", why: "Past (1950) → wurde." },
      { id: "5", type: "order", words: ["geöffnet", "um 8 Uhr", "wird", "Die Tür"], answers: ["Die Tür wird um 8 Uhr geöffnet", "Um 8 Uhr wird die Tür geöffnet"], why: "werden in position 2, Partizip II at the end." },
      { id: "6", type: "choice", q: "Die Lampe wird ___ dem Elektriker installiert.", options: ["von", "mit", "durch"], answer: "von", why: "The person doing it: von + dative." },
      { id: "7", type: "gap", q: "Wann ___ das Paket geliefert? (werden, Präsens)", answers: ["wird"], why: "das Paket (singular) → wird." },
      { id: "8", type: "choice", q: "Active → passive: 'Man repariert die Heizung.'", options: ["Die Heizung wird repariert.", "Die Heizung repariert.", "Die Heizung ist reparieren."], answer: "Die Heizung wird repariert.", why: "The object becomes the subject; werden + Partizip II." },
      { id: "9", type: "gap", q: "Die Computer ___ gestern installiert. (werden, Präteritum)", answers: ["wurden"], why: "Plural, past → wurden." },
      { id: "10", type: "choice", q: "In der Werkstatt ___ viel gearbeitet.", options: ["wird", "werden", "wurdet"], answer: "wird", why: "Passive without a subject uses the 3rd person singular: es wird gearbeitet." },
    ],
  },
  {
    id: "konjunktiv-2",
    title: "Konjunktiv II",
    titleEn: "Wishes, unreal situations, polite requests",
    level: "B1",
    topic: "verbs",
    summary: [
      "Konjunktiv II is for wishes, unreal situations and polite requests.",
      "Most verbs: würde + infinitive (end): Ich würde gern reisen.",
      "sein, haben and modal verbs use their own forms: wäre, hätte, könnte, müsste, sollte.",
      "Unreal condition: Wenn ich Zeit hätte, würde ich kommen.",
    ],
    table: {
      head: ["", "sein", "haben", "können", "werden"],
      rows: [
        ["ich", "wäre", "hätte", "könnte", "würde"],
        ["du", "wärst", "hättest", "könntest", "würdest"],
        ["er/sie/es", "wäre", "hätte", "könnte", "würde"],
        ["wir", "wären", "hätten", "könnten", "würden"],
        ["ihr", "wärt", "hättet", "könntet", "würdet"],
        ["sie/Sie", "wären", "hätten", "könnten", "würden"],
      ],
    },
    examples: [
      { de: "Könnten Sie mir bitte helfen?", en: "Could you help me, please?" },
      { de: "Wenn ich mehr Geld hätte, würde ich ein Auto kaufen.", en: "If I had more money, I would buy a car." },
    ],
    questions: [
      { id: "1", type: "choice", q: "Wenn ich Zeit ___, würde ich kommen.", options: ["hätte", "habe", "hatte"], answer: "hätte", why: "Unreal condition → Konjunktiv II of haben: hätte." },
      { id: "2", type: "gap", q: "Ich ___ gern in Deutschland arbeiten. (werden)", answers: ["würde"], why: "Wish: würde + infinitive." },
      { id: "3", type: "choice", q: "___ Sie mir bitte das Salz geben?", options: ["Könnten", "Konnten", "Kannst"], answer: "Könnten", why: "Polite request with Sie: Könnten Sie …?" },
      { id: "4", type: "gap", q: "Wenn ich reich ___, würde ich viel reisen. (sein)", answers: ["wäre"], why: "Konjunktiv II of sein: wäre." },
      { id: "5", type: "choice", q: "An deiner Stelle ___ ich mehr lernen.", options: ["würde", "wurde", "werde"], answer: "würde", why: "Advice / unreal: würde (with umlaut)." },
      { id: "6", type: "gap", q: "Wir ___ gern mehr Urlaub. (haben)", answers: ["hätten"], why: "Wish with haben: wir hätten." },
      { id: "7", type: "choice", q: "Es ___ schön, wenn du kommst.", options: ["wäre", "war", "würde"], answer: "wäre", why: "sein → wäre." },
      { id: "8", type: "order", prefix: "Wenn ich mehr Zeit hätte,", words: ["mehr Deutsch", "lernen", "ich", "würde"], answers: ["würde ich mehr Deutsch lernen"], why: "After the wenn-clause the main clause starts with the verb (würde)." },
      { id: "9", type: "choice", q: "Du ___ zum Arzt gehen. (advice)", options: ["solltest", "sollst", "solltet"], answer: "solltest", why: "Advice: Konjunktiv II of sollen, du solltest." },
      { id: "10", type: "gap", q: "Ich ___ gern einen Kaffee, bitte. (haben)", answers: ["hätte"], why: "Polite order in a café: Ich hätte gern …" },
    ],
  },
  {
    id: "adjektivendungen",
    title: "Adjektivendungen",
    titleEn: "Adjective endings",
    level: "B1",
    topic: "adjectives",
    summary: [
      "Before a noun the adjective needs an ending.",
      "After der/die/das: -e in the nominative singular (and feminine/neuter accusative), otherwise -en.",
      "After ein/kein/mein the adjective shows the gender where the article doesn't: ein neuer Job, ein neues Auto.",
      "Without an article the adjective takes the article's ending: kalter Kaffee, frisches Brot.",
    ],
    table: {
      head: ["", "nach der/die/das", "nach ein/eine"],
      rows: [
        ["Nom. maskulin", "der neue Tisch", "ein neuer Tisch"],
        ["Nom. feminin", "die neue Lampe", "eine neue Lampe"],
        ["Nom. neutral", "das neue Auto", "ein neues Auto"],
        ["Akk. maskulin", "den neuen Tisch", "einen neuen Tisch"],
        ["Dativ", "dem neuen Tisch", "einem neuen Tisch"],
        ["Plural", "die neuen Autos", "neue Autos (ohne Artikel) · keine/meine neuen Autos"],
      ],
    },
    examples: [
      { de: "Ich habe einen neuen Job.", en: "I have a new job." },
      { de: "Das ist ein großes Problem.", en: "That is a big problem." },
    ],
    questions: [
      { id: "1", type: "gap", q: "Das ist ein ___ Auto. (neu)", answers: ["neues"], why: "ein doesn't show neuter, so the adjective does: neues." },
      { id: "2", type: "gap", q: "Der ___ Mann ist mein Chef. (alt)", answers: ["alte"], why: "After der in the nominative: -e." },
      { id: "3", type: "choice", q: "Ich suche einen ___ Job.", options: ["gut", "guten", "guter"], answer: "guten", why: "Accusative masculine: einen guten." },
      { id: "4", type: "gap", q: "Sie trägt eine ___ Jacke. (rot)", answers: ["rote"], why: "Accusative feminine: eine rote." },
      { id: "5", type: "choice", q: "Wir wohnen in einer ___ Wohnung.", options: ["kleinen", "kleine", "kleiner"], answer: "kleinen", why: "Dative: -en." },
      { id: "6", type: "gap", q: "Ich trinke gern ___ Kaffee. (heiß, no article)", answers: ["heißen"], why: "No article, accusative masculine (like den) → heißen." },
      { id: "7", type: "choice", q: "Das sind die ___ Kollegen.", options: ["neuen", "neue", "neuer"], answer: "neuen", why: "Plural after die: -en." },
      { id: "8", type: "gap", q: "Mit dem ___ Werkzeug geht es schneller. (richtig)", answers: ["richtigen"], why: "Dative: -en." },
      { id: "9", type: "choice", q: "Er ist ein ___ Elektroniker.", options: ["guter", "gute", "guten"], answer: "guter", why: "Nominative masculine after ein: -er." },
      { id: "10", type: "gap", q: "Ich esse gern ___ Brot. (frisch, no article)", answers: ["frisches"], why: "No article, neuter (like das) → frisches." },
    ],
  },

  // ======================= B2 =======================
  {
    id: "genitiv",
    title: "Genitiv: wegen, trotz, während",
    titleEn: "Genitive and its prepositions",
    level: "B2",
    topic: "cases",
    summary: [
      "The genitive shows possession (das Auto des Lehrers) and follows wegen, trotz, während, statt, innerhalb, außerhalb.",
      "Masculine and neuter: des + -s or -es on the noun (but nouns like der Kollege, der Student: des Kollegen, des Studenten). Feminine and plural: der.",
      "In everyday speech many people use the dative instead, but exams and written German expect the genitive.",
    ],
    table: {
      head: ["", "Nominativ", "Genitiv"],
      rows: [
        ["maskulin", "der Vertrag", "des Vertrags"],
        ["neutral", "das Wetter", "des Wetters"],
        ["feminin", "die Prüfung", "der Prüfung"],
        ["Plural", "die Kosten", "der Kosten"],
      ],
    },
    examples: [
      { de: "Wegen des Regens bleiben wir zu Hause.", en: "Because of the rain we're staying at home." },
      { de: "Trotz der Kälte arbeiten sie draußen.", en: "Despite the cold they're working outside." },
    ],
    questions: [
      { id: "1", type: "choice", q: "___ des schlechten Wetters fällt das Spiel aus.", options: ["Wegen", "Trotz", "Während"], answer: "Wegen", why: "A reason → wegen." },
      { id: "2", type: "gap", q: "Trotz ___ Regens gehen wir spazieren. (der)", answers: ["des"], why: "der Regen → genitive des Regens." },
      { id: "3", type: "choice", q: "Während ___ Arbeit trinke ich viel Wasser.", options: ["die", "der", "den"], answer: "der", why: "die Arbeit → genitive der Arbeit." },
      { id: "4", type: "choice", q: "Das ist das Auto ___.", options: ["meines Bruders", "meinem Bruder", "mein Bruder"], answer: "meines Bruders", why: "Possession → genitive: meines Bruders." },
      { id: "5", type: "gap", q: "Wegen ___ Prüfung lerne ich jeden Tag. (die)", answers: ["der"], why: "die Prüfung → genitive der Prüfung." },
      { id: "6", type: "choice", q: "Bitte bezahlen Sie innerhalb ___ Woche.", options: ["einer", "eine", "einem"], answer: "einer", why: "innerhalb + genitive; die Woche → einer Woche." },
      { id: "7", type: "gap", q: "Statt ___ Busses nehmen wir ein Taxi. (der)", answers: ["des"], why: "der Bus → genitive des Busses." },
      { id: "8", type: "choice", q: "Trotz ___ Probleme hat er die Prüfung bestanden.", options: ["der", "die", "den"], answer: "der", why: "Plural genitive → der Probleme." },
      { id: "9", type: "choice", q: "Die Farbe ___ Kabels ist wichtig.", options: ["des", "dem", "der"], answer: "des", why: "das Kabel → genitive des Kabels." },
      { id: "10", type: "gap", q: "Während ___ Ausbildung lernt man viel. (die)", answers: ["der"], why: "die Ausbildung → genitive der Ausbildung." },
    ],
  },
  {
    id: "konnektoren",
    title: "Zweiteilige Konnektoren",
    titleEn: "Two-part connectors",
    level: "B2",
    topic: "sentence",
    summary: [
      "sowohl … als auch (both … and) · weder … noch (neither … nor) · entweder … oder (either … or).",
      "nicht nur … sondern auch (not only … but also) · zwar … aber (it's true … but) · je … desto (the more … the more).",
      "They make your B2 writing and speaking sound structured. After 'desto' + comparative comes the verb.",
    ],
    table: {
      head: ["Konnektor", "Beispiel"],
      rows: [
        ["sowohl … als auch", "Ich spreche sowohl Arabisch als auch Französisch."],
        ["weder … noch", "Er hat weder Zeit noch Geld."],
        ["entweder … oder", "Entweder rufst du an, oder du schreibst eine E-Mail."],
        ["nicht nur … sondern auch", "Sie ist nicht nur nett, sondern auch kompetent."],
        ["zwar … aber", "Die Arbeit ist zwar hart, aber sie macht Spaß."],
        ["je … desto", "Je mehr ich übe, desto besser spreche ich."],
      ],
    },
    examples: [
      { de: "Die Arbeit ist zwar hart, aber sie macht Spaß.", en: "The work is hard, it's true, but it's fun." },
      { de: "Je mehr ich übe, desto besser spreche ich.", en: "The more I practise, the better I speak." },
    ],
    questions: [
      { id: "1", type: "choice", q: "Ich spreche sowohl Englisch ___ Französisch.", options: ["als auch", "oder", "noch"], answer: "als auch", why: "sowohl … als auch = both … and." },
      { id: "2", type: "choice", q: "Er hat weder Zeit ___ Lust.", options: ["noch", "oder", "als auch"], answer: "noch", why: "weder … noch = neither … nor." },
      { id: "3", type: "choice", q: "___ du kommst heute, oder du kommst morgen.", options: ["Entweder", "Weder", "Sowohl"], answer: "Entweder", why: "entweder … oder = either … or." },
      { id: "4", type: "choice", q: "Die Wohnung ist zwar klein, ___ sie ist billig.", options: ["aber", "sondern", "oder"], answer: "aber", why: "zwar … aber." },
      { id: "5", type: "choice", q: "Je mehr du liest, ___ mehr Wörter lernst du.", options: ["desto", "als", "so"], answer: "desto", why: "je … desto." },
      { id: "6", type: "choice", q: "Sie ist nicht nur Elektronikerin, ___ auch Ingenieurin.", options: ["sondern", "aber", "oder"], answer: "sondern", why: "nicht nur … sondern auch." },
      { id: "7", type: "gap", q: "Je früher wir anfangen, ___ früher sind wir fertig.", answers: ["desto", "umso"], why: "je … desto (or umso)." },
      { id: "8", type: "choice", q: "Ich trinke ___ Kaffee noch Tee.", options: ["weder", "entweder", "sowohl"], answer: "weder", why: "weder … noch." },
      { id: "9", type: "order", prefix: "Je mehr ich übe,", words: ["ich", "spreche", "besser", "desto"], answers: ["desto besser spreche ich"], why: "desto + comparative, then the verb, then the subject." },
      { id: "10", type: "choice", q: "Which sentence is correct?", options: ["Entweder wir fahren mit dem Zug, oder wir fliegen.", "Entweder wir fahren mit dem Zug, noch wir fliegen.", "Weder wir fahren mit dem Zug, oder wir fliegen."], answer: "Entweder wir fahren mit dem Zug, oder wir fliegen.", why: "entweder goes with oder; weder goes with noch." },
    ],
  },
  {
    id: "passiv-modal-perfekt",
    title: "Passiv mit Modalverb und im Perfekt",
    titleEn: "Passive with modal verbs and in the Perfekt",
    level: "B2",
    topic: "verbs",
    summary: [
      "With a modal verb: modal (position 2) + Partizip II + werden (end): Das Kabel muss gewechselt werden.",
      "Perfekt passive: sein + Partizip II + worden (not geworden!): Das Haus ist gebaut worden.",
      "In a subordinate clause the conjugated verb goes to the very end: …, weil das Gerät repariert werden muss.",
    ],
    table: {
      head: ["Form", "Beispiel"],
      rows: [
        ["Präsens", "Die Anlage wird geprüft."],
        ["Präteritum", "Die Anlage wurde geprüft."],
        ["Perfekt", "Die Anlage ist geprüft worden."],
        ["mit Modalverb", "Die Anlage muss geprüft werden."],
        ["Nebensatz", "…, dass die Anlage geprüft werden muss."],
      ],
    },
    examples: [
      { de: "Die Sicherung muss sofort gewechselt werden.", en: "The fuse must be replaced immediately." },
      { de: "Der Fehler ist schon gefunden worden.", en: "The fault has already been found." },
    ],
    questions: [
      { id: "1", type: "choice", q: "Das Kabel muss gewechselt ___.", options: ["werden", "worden", "wird"], answer: "werden", why: "Modal verb + Partizip II + werden." },
      { id: "2", type: "choice", q: "Das Haus ist 2010 gebaut ___.", options: ["worden", "geworden", "werden"], answer: "worden", why: "Perfekt passive uses worden, not geworden." },
      { id: "3", type: "gap", q: "Die Rechnung ___ bis Freitag bezahlt werden. (müssen)", answers: ["muss"], why: "die Rechnung (singular) → muss." },
      { id: "4", type: "order", words: ["werden", "gelöst", "kann", "Das Problem"], answers: ["Das Problem kann gelöst werden"], why: "Modal in position 2, then Partizip II + werden at the end." },
      { id: "5", type: "choice", q: "Die E-Mail ___ schon geschickt worden.", options: ["ist", "hat", "wird"], answer: "ist", why: "Perfekt passive: sein + Partizip II + worden." },
      { id: "6", type: "gap", q: "Hier darf nicht geraucht ___.", answers: ["werden"], why: "Modal + Partizip II + werden." },
      { id: "7", type: "choice", q: "Ich glaube, dass die Maschine repariert werden ___.", options: ["muss", "müssen", "musst"], answer: "muss", why: "Subordinate clause: the conjugated modal goes to the very end; die Maschine → muss." },
      { id: "8", type: "choice", q: "Perfekt passive of 'Die Tür wird geöffnet':", options: ["Die Tür ist geöffnet worden.", "Die Tür hat geöffnet worden.", "Die Tür ist geöffnet geworden."], answer: "Die Tür ist geöffnet worden.", why: "sein + Partizip II + worden." },
      { id: "9", type: "gap", q: "Die Fenster ___ gestern geputzt worden. (sein)", answers: ["sind"], why: "Plural → sind … worden." },
      { id: "10", type: "order", prefix: "Ich weiß nicht,", words: ["kann", "werden", "repariert", "das Gerät", "ob"], answers: ["ob das Gerät repariert werden kann"], why: "Subordinate clause: Partizip II + werden + modal at the very end." },
    ],
  },
];

export const GRAMMAR_BY_ID = new Map(GRAMMAR.map((r) => [r.id, r]));

/** Global id of a question: "ruleId:questionId". */
export function questionKey(ruleId: string, questionId: string): string {
  return `${ruleId}:${questionId}`;
}

// ---------- checking answers ----------
const clean = (s: string) =>
  s
    .normalize("NFC")
    .replace(/[.,!?;:"„“”]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/** True when `given` is an accepted answer. Case and punctuation don't count (word order does). */
export function isRight(q: Question, given: string): boolean {
  const g = clean(given);
  if (!g) return false;
  if (q.type === "choice") return g === clean(q.answer);
  return q.answers.some((a) => clean(a) === g);
}

/** The answer to show after a wrong try. */
export function rightAnswer(q: Question): string {
  return q.type === "choice" ? q.answer : q.answers[0];
}

/** The question as one line of text, for result and mistake lists. */
export function questionText(q: Question): string {
  if (q.type === "order") return `${q.prefix ? `${q.prefix} ` : ""}[${q.words.join(" / ")}]${q.end ?? "."}`;
  return q.q;
}
