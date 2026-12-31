// Original illustrations, drawn in code so they stay sharp, load instantly and follow the theme.
// All are decorative: the text next to each one carries the meaning.
import type { ReactNode } from "react";

const BG = "var(--art-bg)", CARD = "var(--art-card)", INK = "var(--art-ink)", LINE = "var(--art-line)", BLUE = "var(--art-blue)", VIOLET = "var(--art-violet)";

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 240 130" width="100%" aria-hidden="true" focusable="false" style={{ display: "block", background: BG }}>
      {children}
    </svg>
  );
}

const label = (x: number, y: number, text: string, fill = INK, size = 11) => (
  <text x={x} y={y} fill={fill} fontSize={size} fontWeight={700} textAnchor="middle" style={{ fontFamily: "var(--font-body)" }}>{text}</text>
);

const quadrants = (highlight: number) =>
  [[58, 14], [122, 14], [58, 68], [122, 68]].map(([x, y], i) => (
    <rect key={i} x={x} y={y} width={60} height={50} rx={8} fill={i === highlight ? BLUE : CARD} opacity={i === highlight ? 0.9 : 1} />
  ));

const ART: Record<string, ReactNode> = {
  "value-vs-effort": (
    <>
      {quadrants(0)}
      <circle cx={80} cy={34} r={7} fill="#fff" />
      <circle cx={97} cy={46} r={5} fill="#fff" />
      <circle cx={150} cy={32} r={8} fill={VIOLET} />
      <circle cx={84} cy={94} r={5} fill={LINE} />
      <circle cx={160} cy={98} r={6} fill={INK} opacity={0.5} />
    </>
  ),
  rice: (
    <>
      {[["R", 46, 84], ["I", 86, 60], ["C", 126, 70], ["E", 166, 34]].map(([t, x, h], i) => (
        <g key={t as string}>
          <rect x={x as number} y={106 - (h as number)} width={28} height={h as number} rx={6} fill={i === 3 ? VIOLET : BLUE} opacity={i === 1 ? 0.75 : 1} />
          {label((x as number) + 14, 122, t as string)}
        </g>
      ))}
    </>
  ),
  ice: (
    <>
      {[["I", 52, 0.85], ["C", 120, 0.6], ["E", 188, 0.72]].map(([t, x, v]) => (
        <g key={t as string}>
          <circle cx={x as number} cy={65} r={27} fill={CARD} />
          <circle cx={x as number} cy={65} r={27} fill="none" stroke={t === "C" ? VIOLET : BLUE} strokeWidth={8}
            strokeDasharray={`${(v as number) * 169.6} 169.6`} strokeLinecap="round" transform={`rotate(-90 ${x} 65)`} />
          {label(x as number, 70, t as string, INK, 14)}
        </g>
      ))}
    </>
  ),
  moscow: (
    <>
      {[["M", 30, 4, BLUE], ["S", 78, 3, VIOLET], ["C", 126, 2, BLUE], ["W", 174, 1, LINE]].map(([t, x, n, c]) => (
        <g key={t as string}>
          {Array.from({ length: n as number }, (_, i) => (
            <rect key={i} x={x as number} y={88 - i * 21} width={36} height={17} rx={5} fill={c as string} opacity={t === "C" ? 0.55 : 1} />
          ))}
          {label((x as number) + 18, 122, t as string)}
        </g>
      ))}
    </>
  ),
  "eisenhower-matrix": (
    <>
      {quadrants(1)}
      <path d="M140 39l8 8 16-17" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <g fill="none" stroke={VIOLET} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
        <rect x={76} y={28} width={24} height={22} rx={4} /><path d="M82 24v7M94 24v7M76 36h24" />
        <path d="M76 93h22m-8-8l8 8-8 8" />
      </g>
      <path d="M144 85l16 16m0-16l-16 16" stroke={LINE} strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  "kano-model": (
    <>
      <rect x={34} y={12} width={172} height={106} rx={10} fill={CARD} />
      <path d="M46 65h148M120 22v86" stroke={LINE} strokeWidth={2} />
      <path d="M52 62C100 60 150 52 188 22" fill="none" stroke={VIOLET} strokeWidth={4} strokeLinecap="round" />
      <path d="M58 104L184 28" fill="none" stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
      <path d="M52 108C90 76 140 70 188 68" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
    </>
  ),
  "cost-of-delay": (
    <>
      <path d="M28 108C80 106 130 92 170 62S206 26 212 18V108Z" fill={BLUE} opacity={0.25} />
      <path d="M28 108C80 106 130 92 170 62S206 26 212 18" fill="none" stroke={BLUE} strokeWidth={5} strokeLinecap="round" />
      <path d="M28 108h190" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
      <circle cx={64} cy={48} r={28} fill={CARD} />
      <path d="M64 32v17l12 8" fill="none" stroke={VIOLET} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  compare: (
    <>
      {[[46, BLUE], [98, VIOLET], [150, CARD]].map(([x, c]) => (
        <rect key={x} x={x as number} y={32} width={44} height={66} rx={9} fill={c as string} />
      ))}
      <path d="M160 66h22m-8-8l8 8-8 8" fill="none" stroke={BLUE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M58 65l7 7 13-14" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M113 58a7 7 0 1110 7c-3 1-3 3-3 5m0 9v1" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  "build-vs-buy-framework": (
    <>
      <path d="M120 26v82M86 108h68M62 42l116-8" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={120} cy={38} r={7} fill={VIOLET} />
      <path d="M38 76l24-34 24 34Z" fill="none" stroke={LINE} strokeWidth={2} />
      <path d="M154 68l24-34 24 34Z" fill="none" stroke={LINE} strokeWidth={2} />
      <path d="M36 76h52a26 14 0 01-52 0Z" fill={BLUE} />
      <path d="M152 68h52a26 14 0 01-52 0Z" fill={VIOLET} />
    </>
  ),
  "build-vs-buy-template": (
    <>
      <rect x={66} y={12} width={108} height={130} rx={10} fill={CARD} />
      <rect x={80} y={25} width={56} height={8} rx={4} fill={INK} />
      {[48, 72, 96].map((y, i) => (
        <g key={y}>
          <rect x={80} y={y} width={16} height={16} rx={4} fill={i < 2 ? BLUE : "none"} stroke={i < 2 ? BLUE : LINE} strokeWidth={2} />
          {i < 2 && <path d={`M84 ${y + 8}l3 3 6-6`} fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />}
          <rect x={104} y={y + 5} width={[52, 38, 46][i]} height={6} rx={3} fill={LINE} />
        </g>
      ))}
    </>
  ),
  "make-or-buy-decision": (
    <>
      <path d="M36 65h54C120 65 120 34 160 34M90 65c30 0 30 31 70 31" fill="none" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
      <circle cx={36} cy={65} r={11} fill={INK} />
      <rect x={156} y={14} width={52} height={40} rx={10} fill={BLUE} />
      <rect x={156} y={76} width={52} height={40} rx={10} fill={VIOLET} />
      <path d="M170 42l18-18m-14-2l20 20" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <path d="M169 89h5l5 17h14l5-12h-21" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

const ICONS: Record<string, ReactNode> = {
  "product-managers": <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></>,
  "program-managers": <path d="M4 6h9M8 12h10M12 18h8" />,
  "vp-engineering": <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  cto: <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></>,
  "chief-product-officers": <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" /></>,
};

export function RoleIcon({ slug }: { slug: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICONS[slug] ?? ICONS["product-managers"]}
    </svg>
  );
}

// Role slugs draw their icon large; every other name is one of the diagrams above.
export default function Art({ name }: { name: string }) {
  if (ICONS[name]) {
    return (
      <Frame>
        <circle cx={120} cy={65} r={46} fill={CARD} />
        <g transform="translate(90 35) scale(2.5)" fill="none" stroke={BLUE} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</g>
      </Frame>
    );
  }
  return <Frame>{ART[name] ?? ART["value-vs-effort"]}</Frame>;
}
