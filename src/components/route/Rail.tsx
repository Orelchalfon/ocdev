import { MotionValue, useReducedMotion } from "framer-motion";
import { ReactNode, useEffect, useRef } from "react";
import { useWideScreen } from "../../hooks/useWideScreen";
import { RIDE_AT } from "./geometry";

interface RailProps {
  children: ReactNode;
  /** False while the bus is still on the road above. */
  running?: boolean;
  /** How much of the bus has come over from the road above, 0 to 1. */
  arrived?: MotionValue<number>;
}

/** The road carried down the page. It fills behind a bus that rides it as you scroll. */
const Rail = ({ children, running = true, arrived }: RailProps) => {
  const still = useReducedMotion() ?? false;
  /** Half the length of the bus, as sized in index.css. */
  const half = useWideScreen() ? 56 : 28;
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLElement>(null);
  const bus = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (still || !track.current) return;
    const line = track.current;
    const startedAt = performance.now();
    let frame = 0;
    let lastY = window.scrollY;
    let lastTime = startedAt;
    let shake = 0;

    const draw = (now: number) => {
      frame = 0;
      const view = window.innerHeight;
      const { top, height } = line.getBoundingClientRect();
      const y = window.scrollY;
      const furthest = Math.max(1, document.documentElement.scrollHeight - view);

      // Short pages end before the line rises to the bus, so there the bus drops to meet its end.
      const ride = view * RIDE_AT;
      const missing = Math.max(0, top + height + y - furthest - ride - half * 2);
      const at = ride + missing * Math.min(1, y / furthest);

      // The first moment eases in, in case a fast scroll left the bus behind.
      const caughtUp = Math.min(1, (now - startedAt) / 350);
      const end = at + half * (missing ? 1 + Math.min(1, y / furthest) : 1);
      const goal = Math.min(height, Math.max(0, end - top));

      // The bus slides out from under the panel exactly as the one above drives off it,
      // so there is always one bus. If the panel has already gone, it is simply here.
      const out = arrived && top > 72 ? half * (2 * arrived.get() - 1) : half;
      const early = Math.min(goal, Math.max(0, out));
      const reach = running ? early + (goal - early) * caughtUp : early;
      if (fill.current) fill.current.style.transform = `scaleY(${height ? reach / height : 0})`;

      const speed = Math.abs(y - lastY) / Math.max(8, now - lastTime);
      shake += (Math.min(1, speed) - shake) * 0.25;
      if (shake < 0.02) shake = 0;
      lastY = y;
      lastTime = now;
      if (bus.current) {
        const slide = Math.min(0, out - half);
        bus.current.style.visibility = out > -half ? "visible" : "hidden";
        bus.current.style.top = `${at}px`;
        bus.current.style.transform = `translateY(${slide.toFixed(1)}px) ` + (shake
          ? `rotate(${(Math.sin(y / 17) * 1.4 * shake).toFixed(2)}deg) scale(${(1 + Math.sin(y / 11) * 0.02 * shake).toFixed(4)})`
          : "");
      }
      if (shake || (running && caughtUp < 1)) request();
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    request();
    const unfollow = arrived?.on("change", request);
    const observer = new ResizeObserver(request);
    observer.observe(line);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      unfollow?.();
      observer.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [running, still, half, arrived]);

  return (
    <div className='rail'>
      <div className='rail-track' ref={track} aria-hidden='true'>
        <i className='rail-fill' ref={fill} />
      </div>
      {/* A layer of its own, so the bus passes over the stops and not under them. */}
      <div className='rail-lane' aria-hidden='true'>
        <svg className='rail-bus' ref={bus} viewBox='0 0 56 112'>
          <rect x='3' y='3' width='50' height='106' rx='13' fill='#131a29' />
          <rect x='8' y='10' width='40' height='84' rx='7' fill='#fff' />
          <rect x='17' y='24' width='22' height='26' rx='3' fill='#dfe5ec' />
          <path d='M9 97h38l-3 7H12z' fill='#131a29' />
          <circle cx='13' cy='107' r='3' fill='#ff8463' />
          <circle cx='43' cy='107' r='3' fill='#ff8463' />
        </svg>
      </div>
      {children}
    </div>
  );
};

export default Rail;
