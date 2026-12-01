import { BODY_INNER_TRANSFORM, BODY_LAYER_TRANSFORM, BODY_PATHS } from "@/lib/content/body-paths";

/** The front view and the back view of the drawing: the window on the original coordinates. */
export const BODY_VIEWS = {
  front: "2 280 330 745",
  back: "430 280 310 745",
} as const;

/** The body drawing (front and back figures). Hotspots are drawn on top by the component that uses it. */
export default function BodyOutline({ view }: { view: keyof typeof BODY_VIEWS }) {
  return (
    <>
      <g transform={BODY_LAYER_TRANSFORM}>
        <g transform={BODY_INNER_TRANSFORM} fill="none" stroke="var(--body-line)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          {BODY_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </g>
      {/* The drawing has no navel: a small one, so "der Bauchnabel" points at something. */}
      {view === "front" && <circle cx="160" cy="575" r="2.6" fill="none" stroke="var(--body-line)" strokeWidth="1.2" />}
    </>
  );
}
