import { linePath, type Point } from '@/lib/market';

const W = 600;
const H = 190;

/** The filled line both the price and the savings rate are drawn with. */
export default function AreaChart({ points, tone, label }: { points: Point[]; tone: 'up' | 'down' | 'rate'; label: string }) {
  const d = linePath(points, W, H, 12);
  return (
    <svg className={'gr-big ' + tone} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label}>
      {[1, 2, 3].map((n) => (
        <path key={n} className="gr-grid" d={`M0 ${(H * n) / 4}H${W}`} />
      ))}
      <path className="gr-fill" d={`${d}L${W} ${H}L0 ${H}Z`} />
      <path className="gr-line" d={d} />
    </svg>
  );
}
