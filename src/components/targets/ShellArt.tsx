// A target drawn as a shell; its size stands for the page limit (Design Spec: "Shell card").
const KINDS = [
  { fill: "#ff6a4c", stripe: "#ffb19e" }, // spiky conch
  { fill: "#48c9c1", stripe: "#a8e6e1" }, // round snail
  { fill: "#ffc23d", stripe: "#ffe29a" }, // long cone
];

export function ShellArt({ index, scale, className = "h-[160px] w-full" }: { index: number; scale: number; className?: string }) {
  const k = KINDS[index % KINDS.length];
  const s = Math.max(0.6, Math.min(1.15, scale));
  const kind = index % 3;
  return (
    <svg aria-hidden viewBox="0 -24 200 174" className={className}>
      <ellipse cx="100" cy="138" rx={70 * s} ry="7" fill="#f6dda8" />
      <g transform={`translate(100 ${136 - 60 * s}) scale(${s})`} stroke="#2a1719" strokeWidth={3.5 / s} strokeLinejoin="round">
        {kind === 0 && (
          <>
            <path d="M-62 30 L-30 -58 L-10 -40 L6 -66 L18 -36 L40 -52 L44 -20 L62 -18 L50 8 Q58 50 10 58 Q-40 60 -62 30Z" fill={k.fill} />
            <path d="M-40 20 Q0 -10 40 -6 M-30 38 Q10 20 46 18" fill="none" stroke={k.stripe} strokeWidth="5" />
            <circle cx="20" cy="28" r="24" fill="#fff4ea" />
            <ellipse cx="22" cy="30" rx="13" ry="10" fill="#6b2a1c" />
          </>
        )}
        {kind === 1 && (
          <>
            <circle cx="-6" cy="0" r="58" fill={k.fill} />
            <path d="M-6 0 m-8 0 a8 8 0 1 1 16 0 a16 16 0 1 1 -32 0 a24 24 0 1 1 48 0 a32 32 0 1 1 -64 0" fill="none" stroke="#2a8d87" strokeWidth="5" />
            <ellipse cx="34" cy="34" rx="26" ry="20" fill="#fff4ea" />
            <ellipse cx="36" cy="36" rx="16" ry="12" fill="#0d5a63" />
          </>
        )}
        {kind === 2 && (
          <>
            <path d="M-20 -70 Q10 -10 30 40 Q20 60 0 56 Q-30 40 -30 -20Z" fill={k.fill} />
            <path d="M-24 -40 l18 -6 M-26 -20 l26 -8 M-24 0 l32 -8 M-18 20 l34 -8" stroke="#c98a12" strokeWidth="4" fill="none" />
            <ellipse cx="14" cy="44" rx="13" ry="10" fill="#fff4ea" />
            <ellipse cx="15" cy="45" rx="7" ry="6" fill="#4a2f12" />
          </>
        )}
      </g>
    </svg>
  );
}
