// Decoration for each step's scene band. Lives only in the band (Design Spec: "Scene per step").

export type Step = 1 | 2 | 3 | 4 | 5;

export const SCENE: Record<Step, { band: string; base: string; light: string }> = {
  1: { band: "#2e3d77", base: "#f7ecd8", light: "#4a5a9a" }, // Pantai subuh
  2: { band: "#0f6a65", base: "#e3f5f0", light: "#1f8077" }, // Kolam pasang
  3: { band: "#0d5a63", base: "#eaf7f4", light: "#1b7079" }, // Terumbu
  4: { band: "#14524b", base: "#ecf5ea", light: "#22685f" }, // Hutan kelp
  5: { band: "#6a3456", base: "#fff2e4", light: "#874a70" }, // Dermaga senja
};

export function SceneDecor({ step }: { step: Step }) {
  const { base, light } = SCENE[step];
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" viewBox="0 0 1280 186">
      {step === 1 && (
        <g>
          {[[300, 30], [420, 60], [760, 22], [980, 48], [1120, 26], [560, 40], [210, 70]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.6} fill="#fff" opacity={0.7} />
          ))}
          <rect x="0" y="118" width="1280" height="34" fill="#3a6aa8" />
          <circle cx="860" cy="124" r="30" fill="#ffd68a" />
          <rect x="0" y="124" width="1280" height="30" fill="#3a6aa8" />
          <path d="M0 132 h1280" stroke="#7fb0e0" strokeWidth="2" strokeDasharray="30 50" opacity=".6" />
        </g>
      )}
      {step === 2 && (
        <g fill={light}>
          <path d="M520 160 q120 -70 240 0z M900 160 q140 -90 300 0z M0 160 q100 -40 220 0z" />
          <circle cx="560" cy="150" r="6" fill="#ff8a6a" />
          <circle cx="1010" cy="140" r="5" fill="#ffc23d" />
        </g>
      )}
      {step === 3 && (
        <g fill={light}>
          <path d="M560 160 v-60 m0 30 h-14 v-24 m14 6 h14 v-30" stroke={light} strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M940 160 v-70 m0 26 h16 v-26 m-16 10 h-16 v-18" stroke={light} strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M760 162 q60 -60 120 0z M360 162 q40 -36 80 0z" />
          {[[640, 140], [655, 150], [670, 140], [685, 150]].map(([x, y], i) => <rect key={i} x={x} y={y - 20} width="10" height="40" rx="5" />)}
          <circle cx="740" cy="60" r="5" fill="none" stroke={light} strokeWidth="2" />
          <circle cx="760" cy="40" r="3" fill="none" stroke={light} strokeWidth="2" />
        </g>
      )}
      {step === 4 && (
        <g stroke={light} strokeWidth="12" strokeLinecap="round" fill="none">
          <path d="M600 186 q-20 -60 10 -130 M760 186 q25 -70 -5 -150 M980 186 q-25 -50 0 -110" />
        </g>
      )}
      {step === 5 && (
        <g>
          <circle cx="820" cy="120" r="44" fill="#ffb86b" />
          <rect x="0" y="122" width="1280" height="40" fill="#4a3a6a" />
          <path d="M960 128 h320" stroke="#2a1719" strokeWidth="8" />
          {[990, 1060, 1130, 1200, 1270].map((x) => <rect key={x} x={x} y="128" width="7" height="36" fill="#2a1719" />)}
        </g>
      )}
      {/* Shoreline into the work area */}
      <path d="M0 172 q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V186 H0z" fill={base} />
    </svg>
  );
}
