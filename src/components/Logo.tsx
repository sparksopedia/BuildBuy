// Matches app/icon.svg. Colours are fixed so the mark looks the same in light and dark themes.
export default function Logo({ size = 13, onClick }: { size?: number; onClick?: () => void }) {
  const mark = (
    <span
      role="img"
      aria-label="Build or Buy"
      style={{
        display: "inline-block",
        background: "#1E293B",
        color: "#FFFFFF",
        border: "1px solid rgba(255,255,255,0.18)",
        borderRadius: size * 0.45,
        padding: "0.25em 0.55em",
        fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.3,
        letterSpacing: "-0.03em",
      }}
    >
      B<span style={{ color: "#3B82F6" }}>/</span>B
    </span>
  );
  if (!onClick) return mark;
  return (
    <button onClick={onClick} aria-label="Build or Buy home" style={{ background: "none", border: "none", padding: 0, lineHeight: 0 }}>
      {mark}
    </button>
  );
}
