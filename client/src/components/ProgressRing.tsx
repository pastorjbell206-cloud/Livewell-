/** A ring that fills as something is finished (the Academy, your path). Gold on the stage. */
export default function ProgressRing({ done, total, size = 64, label }: { done: number; total: number; size?: number; label: string }) {
  const r = size / 2 - 5;
  const c = 2 * Math.PI * r;
  const part = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <svg className="ac-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle className="ac-ring__track" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="6" />
      <circle
        className="ac-ring__fill"
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={`${c * part} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}
