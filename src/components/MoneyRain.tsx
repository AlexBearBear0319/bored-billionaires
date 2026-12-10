// Fixed positions (no randomness) so server and browser render the same thing.
const NOTES = Array.from({ length: 14 }, (_, k) => ({
  left: (k * 37) % 96,
  width: 46 + (k % 3) * 18,
  height: 26 + (k % 3) * 8,
  duration: 7 + (k % 5),
  delay: -((k * 7) % 60) / 10,
}));

export function MoneyRain() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden opacity-25">
      {NOTES.map((n, i) => (
        <div
          key={i}
          className="money-note"
          style={{
            left: `${n.left}%`,
            width: n.width,
            height: n.height,
            animationDuration: `${n.duration}s`,
            animationDelay: `${n.delay}s`,
          }}
        >
          $
        </div>
      ))}
    </div>
  );
}
