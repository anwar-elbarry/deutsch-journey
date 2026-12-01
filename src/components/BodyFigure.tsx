// A human figure drawn with SVG shapes, front and back view. viewBox 0 0 300 640; the body parts
// in content/basics.ts point at its coordinates. Skin, hair and clothes have fixed colours; the
// outline follows the text colour, so it works in light and dark mode.

const SKIN = "#f1c9a5";
const SKIN_DARK = "#d9a97f";
const HAIR = "#3b2a1a";
const SHIRT = "#4c86d9";
const SHORTS = "#2f3f66";

/** The arm as one path: shoulder → elbow → wrist, mirrored for the other side. */
function Arm({ mirror = false }: { mirror?: boolean }) {
  const t = mirror ? "translate(300 0) scale(-1 1)" : undefined;
  return (
    <g transform={t} stroke="var(--body-line)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {/* upper arm */}
      <path d="M100 214 C 74 222, 62 262, 58 304 L 80 312 C 86 272, 96 246, 110 232 Z" fill={SKIN} />
      {/* forearm */}
      <path d="M58 304 C 50 332, 44 362, 40 388 L 60 392 C 64 364, 72 338, 80 312 Z" fill={SKIN} />
      {/* hand */}
      <path d="M40 388 C 28 396, 22 410, 24 424 L 26 440 C 27 448, 36 448, 36 440 L 34 428 L 44 440 C 46 447, 54 446, 53 438 L 48 426 L 58 434 C 62 440, 69 436, 66 429 L 58 416 L 60 392 Z" fill={SKIN} />
      {/* thumb */}
      <path d="M60 392 C 70 396, 74 406, 70 414 L 58 416" fill={SKIN} />
    </g>
  );
}

function Leg({ mirror = false, back = false }: { mirror?: boolean; back?: boolean }) {
  const t = mirror ? "translate(300 0) scale(-1 1)" : undefined;
  return (
    <g transform={t} stroke="var(--body-line)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {/* thigh (shorts over the top) */}
      <path d="M104 392 C 100 430, 102 462, 106 496 L 140 496 C 144 462, 146 428, 144 392 Z" fill={SKIN} />
      <path d="M100 372 L 150 372 L 148 428 C 132 432, 116 432, 102 428 Z" fill={SHORTS} />
      {/* knee */}
      <ellipse cx="122" cy="494" rx="17" ry="11" fill={SKIN_DARK} />
      {/* lower leg (calf) */}
      <path d="M106 496 C 102 530, 104 562, 110 592 L 136 592 C 142 562, 142 530, 140 496 Z" fill={back ? SKIN_DARK : SKIN} />
      {/* ankle */}
      <ellipse cx="123" cy="590" rx="13" ry="6" fill={SKIN_DARK} />
      {/* foot with toes (front) or heel (back) */}
      {back ? (
        <path d="M108 592 L 138 592 C 146 600, 148 616, 140 626 L 108 626 C 100 616, 100 600, 108 592 Z" fill={SKIN} />
      ) : (
        <path d="M110 592 L 136 592 C 140 604, 138 616, 132 622 L 96 626 C 88 626, 86 618, 92 612 C 100 604, 106 598, 110 592 Z" fill={SKIN} />
      )}
      {!back && (
        <g fill={SKIN}>
          <circle cx="95" cy="622" r="4" />
          <circle cx="104" cy="624" r="4" />
          <circle cx="113" cy="625" r="4" />
          <circle cx="122" cy="625" r="4" />
          <circle cx="131" cy="623" r="4" />
        </g>
      )}
    </g>
  );
}

function Head({ back = false }: { back?: boolean }) {
  return (
    <g stroke="var(--body-line)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {/* neck */}
      <path d="M132 160 L 132 196 L 168 196 L 168 160 Z" fill={SKIN_DARK} />
      {/* ears */}
      <ellipse cx="104" cy="102" rx="9" ry="13" fill={SKIN} />
      <ellipse cx="196" cy="102" rx="9" ry="13" fill={SKIN} />
      {/* face */}
      <path d="M106 90 C 106 40, 194 40, 194 90 C 194 128, 176 164, 150 170 C 124 164, 106 128, 106 90 Z" fill={SKIN} />
      {back ? (
        <path d="M104 92 C 102 36, 198 36, 196 92 C 196 118, 184 140, 150 150 C 116 140, 104 118, 104 92 Z" fill={HAIR} />
      ) : (
        <>
          {/* hair */}
          <path d="M104 92 C 100 40, 200 36, 196 92 C 190 72, 172 60, 150 62 C 128 60, 110 72, 104 92 Z" fill={HAIR} />
          {/* eyebrows */}
          <path d="M120 82 C 126 76, 138 76, 142 80" fill="none" strokeWidth="3" />
          <path d="M158 80 C 162 76, 174 76, 180 82" fill="none" strokeWidth="3" />
          {/* eyes */}
          <ellipse cx="131" cy="95" rx="8" ry="5" fill="#fff" />
          <ellipse cx="169" cy="95" rx="8" ry="5" fill="#fff" />
          <circle cx="132" cy="95" r="3" fill="var(--body-line)" stroke="none" />
          <circle cx="168" cy="95" r="3" fill="var(--body-line)" stroke="none" />
          {/* nose */}
          <path d="M150 100 L 144 118 L 156 118" fill="none" />
          {/* mouth: lips, teeth */}
          <path d="M130 130 C 140 124, 160 124, 170 130 C 164 146, 136 146, 130 130 Z" fill="#c9484f" />
          <path d="M134 131 L 166 131 L 163 136 L 137 136 Z" fill="#fff" stroke="none" />
          <path d="M130 130 C 140 124, 160 124, 170 130" fill="none" strokeWidth="2.6" />
          <path d="M132 134 C 140 148, 160 148, 168 134" fill="none" strokeWidth="2.6" />
          {/* chin line */}
          <path d="M140 158 C 146 162, 154 162, 160 158" fill="none" />
        </>
      )}
    </g>
  );
}

function Torso({ back = false }: { back?: boolean }) {
  return (
    <g stroke="var(--body-line)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {/* shoulders and chest (t-shirt) */}
      <path d="M88 212 C 110 196, 190 196, 212 212 C 206 250, 206 300, 200 372 L 100 372 C 94 300, 94 250, 88 212 Z" fill={SHIRT} />
      {/* t-shirt collar */}
      <path d="M132 196 C 140 206, 160 206, 168 196" fill="none" />
      {/* sleeves */}
      <path d="M88 212 C 76 220, 70 236, 72 250 L 104 244 C 104 230, 108 218, 112 208 Z" fill={SHIRT} />
      <path d="M212 212 C 224 220, 230 236, 228 250 L 196 244 C 196 230, 192 218, 188 208 Z" fill={SHIRT} />
      {back ? (
        <path d="M150 212 L 150 368" fill="none" strokeDasharray="4 6" opacity="0.6" />
      ) : (
        <>
          {/* belly button */}
          <circle cx="150" cy="342" r="2.5" fill="var(--body-line)" stroke="none" />
          {/* belly line */}
          <path d="M122 318 C 136 324, 164 324, 178 318" fill="none" opacity="0.6" />
        </>
      )}
    </g>
  );
}

/** The figure. Hotspots are drawn on top by the component that uses it. */
export default function BodyFigure({ back = false }: { back?: boolean }) {
  return (
    <>
      <Arm />
      <Arm mirror />
      <Leg back={back} />
      <Leg mirror back={back} />
      <Torso back={back} />
      <Head back={back} />
    </>
  );
}
