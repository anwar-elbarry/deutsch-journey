import { genderClass, genderOf, type Gender } from "@/lib/articles";

/**
 * A German word in the colour of its article (der blue, die red, das green, plural orange).
 * Words without an article (verbs, adjectives…) keep the normal colour.
 */
export default function DeWord({ text, plural = false, className = "" }: { text: string; plural?: boolean; className?: string }) {
  const gender: Gender | null = plural ? (text.trim() ? "pl" : null) : genderOf(text);
  return (
    <span lang="de" className={`${genderClass(gender)} ${className}`.trim()}>
      {text}
    </span>
  );
}
