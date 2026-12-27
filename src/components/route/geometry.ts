export interface Point {
  x: number;
  y: number;
}

export interface RouteShape {
  points: Point[];
  /** Distance from the start of the line to each point. */
  lengths: number[];
  /** Distance along the line for each stop, in stop order. */
  stops: number[];
  d: string;
}

/** Turns corner points into a dense polyline with rounded bends. */
const roundCorners = (corners: Point[], radius: number): Point[] => {
  const out: Point[] = [corners[0]];
  for (let i = 1; i < corners.length - 1; i++) {
    const [a, b, c] = [corners[i - 1], corners[i], corners[i + 1]];
    const inLength = Math.hypot(b.x - a.x, b.y - a.y);
    const outLength = Math.hypot(c.x - b.x, c.y - b.y);
    const r = Math.min(radius, inLength / 2, outLength / 2);
    const from = { x: b.x + ((a.x - b.x) / inLength) * r, y: b.y + ((a.y - b.y) / inLength) * r };
    const to = { x: b.x + ((c.x - b.x) / outLength) * r, y: b.y + ((c.y - b.y) / outLength) * r };
    for (let step = 0; step <= 16; step++) {
      const t = step / 16;
      const u = 1 - t;
      out.push({
        x: u * u * from.x + 2 * u * t * b.x + t * t * to.x,
        y: u * u * from.y + 2 * u * t * b.y + t * t * to.y,
      });
    }
  }
  out.push(corners[corners.length - 1]);
  return out;
};

export const buildRoute = (corners: Point[], radius: number, stops: Point[]): RouteShape => {
  const points = roundCorners(corners, radius);
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }

  const project = (stop: Point) => {
    let best = Infinity;
    let at = 0;
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const segment = lengths[i] - lengths[i - 1];
      if (!segment) continue;
      const t = Math.min(1, Math.max(0, ((stop.x - a.x) * (b.x - a.x) + (stop.y - a.y) * (b.y - a.y)) / (segment * segment)));
      const distance = Math.hypot(a.x + (b.x - a.x) * t - stop.x, a.y + (b.y - a.y) * t - stop.y);
      if (distance < best) {
        best = distance;
        at = lengths[i - 1] + segment * t;
      }
    }
    return at;
  };

  return {
    points,
    lengths,
    stops: stops.map(project),
    d: points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(""),
  };
};

/** Position and direction at a distance along the line. */
export const sampleRoute = ({ points, lengths }: RouteShape, distance: number) => {
  const d = Math.min(lengths[lengths.length - 1], Math.max(0, distance));
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < d) i++;
  const [a, b] = [points[i - 1], points[i]];
  const segment = lengths[i] - lengths[i - 1] || 1;
  const t = (d - lengths[i - 1]) / segment;
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    dx: (b.x - a.x) / segment,
    dy: (b.y - a.y) / segment,
  };
};

/** Fills the road from its start up to a fraction of its length. */
export const drawRoad = (path: SVGPathElement | null, fraction: number) => {
  const offset = (1 - Math.min(1, Math.max(0, fraction))).toFixed(4);
  // Repainting the road costs more than asking whether it moved.
  if (path && path.getAttribute("stroke-dashoffset") !== offset) path.setAttribute("stroke-dashoffset", offset);
};

/** Reads a value off a line through points; `xs` must rise. Holds at both ends. */
export const follow = (x: number, xs: number[], ys: number[]) => {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) {
    if (x <= xs[i]) return ys[i - 1] + ((x - xs[i - 1]) / (xs[i] - xs[i - 1])) * (ys[i] - ys[i - 1]);
  }
  return ys[ys.length - 1];
};

/** Height of the bus on screen as it rides the line down a page, as a share of the window. */
export const RIDE_AT = 0.42;

/**
 * The bus leaves the first panel and the smaller one on the page road takes over.
 * `past` is how far its middle is beyond the panel's edge, `scale` its usual size.
 * It narrows to the other's width on the way, and the other shows by the share
 * of this one that has gone, so the two read as a single bus.
 */
export const handOver = (past: number, scale: number, wide: boolean) => {
  const small = Math.min(scale, (wide ? 50 : 25) / 66);
  // How far the bus, drawn at an angle, reaches ahead of and behind its middle.
  const [ahead, behind] = [48 * small, 118 * small];
  // On phones it is narrow as soon as it turns down, since the road runs beside the screen's edge.
  const [run, done] = wide ? [90, ahead] : [70, 100];
  const near = Math.min(1, Math.max(0, (past + done + run) / run));
  const gone = Math.min(1, Math.max(0, (past + ahead) / (ahead + behind)));
  return { size: scale + (small - scale) * near * near * (3 - 2 * near), gone };
};
