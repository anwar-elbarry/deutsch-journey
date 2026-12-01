// Colour code for German nouns, used everywhere a noun appears:
// der = blue, die = red, das = green, plural = orange. Seeing the colour again and again helps remember the gender.

export type Gender = "der" | "die" | "das" | "pl";

/** The gender from the article at the start of a noun ("die Steckdose" → "die"), or null for other words. */
export function genderOf(text: string): Gender | null {
  const m = /^\s*(der|die|das)\s+\S/i.exec(text);
  return m ? (m[1].toLowerCase() as Gender) : null;
}

export function genderClass(gender: Gender | null): string {
  return gender ? `art art-${gender}` : "";
}
