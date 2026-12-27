import { useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { buildRoute, drawRoad, follow, Point } from "./geometry";
import Road from "./Road";

interface Drawn {
  d: string;
  width: number;
  height: number;
  /** Where the road turns, and where it ends, from the top of the stage. */
  turn: number;
  end: number;
  /** Distance along the road: before the turn, after it, and in full. */
  marks: number[];
}

/**
 * The road on the services page, from the heading to the last station. Drawn
 * from where the browser placed the stations, so it is one unbroken piece.
 */
const ServicesRoad = ({ stage }: { stage: HTMLElement | null }) => {
  const still = useReducedMotion() ?? false;
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const driven = useRef<SVGPathElement>(null);

  useLayoutEffect(() => {
    if (!stage) return;
    const measure = () => {
      const box = stage.getBoundingClientRect();
      const head = stage.querySelector(".services-head");
      const stations = stage.querySelectorAll(".line-list > li");
      if (!head || !stations.length) return;
      const styles = getComputedStyle(stage);
      const px = (name: string) => parseFloat(styles.getPropertyValue(name));
      const rtl = styles.direction === "rtl";
      const dot = parseFloat(getComputedStyle(stations[0], "::after").width) / 2;
      const first = stations[0].getBoundingClientRect();
      const last = stations[stations.length - 1].getBoundingClientRect();

      // The stage's own padding carries the road's two distances, already in pixels.
      const inset = px("scroll-margin-top");
      const start = rtl ? inset : box.width - inset;
      const line = rtl ? first.right - box.left - dot : first.left - box.left + dot;
      const turn = head.getBoundingClientRect().bottom - box.top - px("scroll-margin-bottom");
      const end = last.top - box.top + dot;
      const corners: Point[] = [
        { x: start, y: head.getBoundingClientRect().top - box.top },
        { x: start, y: turn },
        { x: line, y: turn },
        { x: line, y: end },
      ];
      const radius = box.width >= 1000 ? 110 : 26;
      const route = buildRoute(corners, radius, [corners[1], corners[2]]);
      setDrawn({
        d: route.d,
        width: box.width,
        height: end,
        turn,
        end,
        marks: [...route.stops, route.lengths[route.lengths.length - 1]],
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [stage]);

  useEffect(() => {
    if (!stage || !drawn || still) return;
    const { turn, end, marks } = drawn;
    const draw = () => {
      const view = window.innerHeight;
      const y = window.scrollY;
      const top = stage.getBoundingClientRect().top + y;
      const furthest = document.documentElement.scrollHeight - view;
      const reachTurn = Math.max(40, top + turn - view * 0.62);
      const pastTurn = Math.max(reachTurn + 160, top + turn - view * 0.42);
      const arrive = Math.max(pastTurn + 1, Math.min(furthest, top + end - view * 0.5));
      const at = follow(y, [0, reachTurn, pastTurn, arrive], [marks[0] * 0.35, ...marks]);
      drawRoad(driven.current, at / marks[2]);
    };
    draw();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    return () => {
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
    };
  }, [stage, drawn, still]);

  return drawn && <Road d={drawn.d} width={drawn.width} height={drawn.height} ref={driven} />;
};

export default ServicesRoad;
