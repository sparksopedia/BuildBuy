// The "B/B" mark drawn as shapes, so generated images look the same without downloading a font.
const b = (x: number) =>
  `M${x} 9.5h5.2c2.4 0 3.8 1.2 3.8 3.1 0 1.2-.6 2.1-1.6 2.6 1.4.4 2.2 1.5 2.2 3 0 2.2-1.6 3.5-4.1 3.5H${x}z` +
  `M${x + 3} 12v2.5h1.9c.9 0 1.4-.5 1.4-1.25s-.5-1.25-1.4-1.25z` +
  `M${x + 3} 17v3h2.2c1 0 1.6-.55 1.6-1.5s-.6-1.5-1.6-1.5z`;

export function LogoMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <path d={b(3.4)} fill="#FFFFFF" fillRule="evenodd" />
      <path d="M13.6 23.5L16.4 8.5h2.4L16 23.5z" fill="#3B82F6" />
      <path d={b(19.2)} fill="#FFFFFF" fillRule="evenodd" />
    </svg>
  );
}
