export interface CurvePoint {
  x: number;
  y: number;
}

/**
 * Generates a smooth monotone cubic Hermite spline SVG path through ordered points.
 * Unlike unconstrained Catmull-Rom or chained SVG `T` curves, monotone Hermite tangents
 * prevent overshoot above local peaks or below baseline values (e.g. dipping under zero).
 */
export function buildMonotoneCurvePath(points: CurvePoint[]): string {
  const n = points.length;
  if (n === 0) return '';
  if (n === 1) return `M ${points[0].x} ${points[0].y}`;
  if (n === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  // Compute segment slopes
  const dx: number[] = [];
  const dy: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dxi = points[i + 1].x - points[i].x;
    const dyi = points[i + 1].y - points[i].y;
    dx.push(dxi);
    dy.push(dyi);
    m.push(dxi !== 0 ? dyi / dxi : 0);
  }

  // Initial node tangents (Fritsch-Carlson)
  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (m[i - 1] + m[i]) / 2;
    }
  }

  // Enforce monotonicity so curve stays bounded within neighboring point values
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
      continue;
    }
    const alpha = tangents[i] / m[i];
    const beta = tangents[i + 1] / m[i];
    const hyp = alpha * alpha + beta * beta;
    if (hyp > 9) {
      const t = 3 / Math.sqrt(hyp);
      tangents[i] = t * alpha * m[i];
      tangents[i + 1] = t * beta * m[i];
    }
  }

  const fmt = (v: number) => Number(v.toFixed(1));
  let d = `M ${fmt(points[0].x)} ${fmt(points[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    const cp1x = points[i].x + h;
    const cp1y = points[i].y + tangents[i] * h;
    const cp2x = points[i + 1].x - h;
    const cp2y = points[i + 1].y - tangents[i + 1] * h;
    d += ` C ${fmt(cp1x)} ${fmt(cp1y)}, ${fmt(cp2x)} ${fmt(cp2y)}, ${fmt(points[i + 1].x)} ${fmt(points[i + 1].y)}`;
  }

  return d;
}

/**
 * Closes a monotone curve path down to `baselineY` for smooth gradient area fills.
 */
export function buildMonotoneAreaPath(points: CurvePoint[], baselineY: number): string {
  if (points.length === 0) return '';
  const line = buildMonotoneCurvePath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}
