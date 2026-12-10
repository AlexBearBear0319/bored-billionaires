export type Mood = "idle" | "sad" | "happy";

const MOUTH: Record<Mood, string> = {
  idle: "M82 165 Q104 176 124 160",
  sad: "M80 176 Q100 156 120 176",
  happy: "M76 160 Q100 198 124 160 Z",
};

/** A billionaire who cries when you spend his money and grins when you don't. */
export function Mascot({ mood }: { mood: Mood }) {
  return (
    <svg viewBox="0 0 200 200" className="size-44 animate-bob" role="img" aria-label={`A ${mood} billionaire with a top hat and monocle`}>
      <circle cx="100" cy="126" r="66" fill="#FFD3A8" stroke="#111" strokeWidth="6" />
      <rect x="58" y="8" width="84" height="64" rx="6" fill="#111" />
      <rect x="58" y="48" width="84" height="14" fill="#FF5CA8" />
      <rect x="32" y="66" width="136" height="14" rx="7" fill="#111" />
      <circle cx="76" cy="108" r="7" fill="#111" />
      <circle cx="126" cy="108" r="7" fill="#111" />
      <circle cx="126" cy="108" r="21" fill="none" stroke="#FFC933" strokeWidth="6" />
      <path d="M146 116 Q172 140 160 184" fill="none" stroke="#FFC933" strokeWidth="4" />
      <path d="M100 134 C84 120 60 128 48 148 C70 154 90 150 100 141 C110 150 130 154 152 148 C140 128 116 120 100 134Z" fill="#111" />
      <path d={MOUTH[mood]} fill={mood === "happy" ? "#111" : "none"} stroke="#111" strokeWidth="6" strokeLinecap="round" />
      {mood === "sad" && (
        <g fill="#5BC8FF">
          <ellipse cx="72" cy="128" rx="7" ry="11" className="animate-drip" />
          <ellipse cx="136" cy="134" rx="7" ry="11" className="animate-drip" />
        </g>
      )}
    </svg>
  );
}
