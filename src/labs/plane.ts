/** Geometry helpers for labs drawn on a coordinate plane. */

export type Pt = [number, number];

/** Clip a convex polygon to the half-plane a·x + b·y + c >= 0 (Sutherland–Hodgman). */
export function clipHalfPlane(poly: Pt[], a: number, b: number, c: number): Pt[] {
  const out: Pt[] = [];
  const f = (p: Pt) => a * p[0] + b * p[1] + c;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const fp = f(p);
    const fq = f(q);
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) {
      const t = fp / (fp - fq);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return out;
}

/** Segment of the line a·x + b·y + c = 0 inside the square [-r, r]², or null. */
export function lineInBox(a: number, b: number, c: number, r: number): [Pt, Pt] | null {
  const pts: Pt[] = [];
  if (Math.abs(b) > 1e-9) {
    for (const x of [-r, r]) {
      const y = -(a * x + c) / b;
      if (y >= -r - 1e-9 && y <= r + 1e-9) pts.push([x, y]);
    }
  }
  if (Math.abs(a) > 1e-9) {
    for (const y of [-r, r]) {
      const x = -(b * y + c) / a;
      if (x >= -r - 1e-9 && x <= r + 1e-9) pts.push([x, y]);
    }
  }
  const uniq = pts.filter((p, i) => pts.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6) === i);
  return uniq.length >= 2 ? [uniq[0], uniq[1]] : null;
}

export const toPath = (poly: Pt[], X: (x: number) => number, Y: (y: number) => number) =>
  poly.length ? `M${poly.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("L")}Z` : "";

/** Convert a pointer event on an SVG into viewBox coordinates. */
export function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number): { x: number; y: number } {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = pt.matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}
