import { useReducedMotion } from "framer-motion";
import { ReactNode, useEffect, useRef } from "react";
import { useWideScreen } from "../../hooks/useWideScreen";
import { RIDE_AT } from "./geometry";

const HALF_BUS = 56;

interface RailProps {
  children: ReactNode;
  /** False while the bus is still on the road above. */
  running?: boolean;
  /** The road arrives from a panel above, whose round corner it passes. */
  joined?: boolean;
}

/** The road carried down the page. It fills behind a bus that rides it as you scroll. */
const Rail = ({ children, running = true, joined = false }: RailProps) => {
  const still = useReducedMotion() ?? false;
  /** Phones have the road but no bus on it, so nothing there needs shaking. */
  const wide = useWideScreen();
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
      const missing = Math.max(0, top + height + y - furthest - ride - HALF_BUS * 2);
      const at = ride + missing * Math.min(1, y / furthest);

      // The first moment eases in, in case a fast scroll left the bus behind.
      const caughtUp = Math.min(1, (now - startedAt) / 350);
      const end = at + HALF_BUS * (missing ? 1 + Math.min(1, y / furthest) : 1);
      const reach = running ? Math.min(height, Math.max(0, end - top)) * caughtUp : 0;
      if (fill.current) fill.current.style.transform = `scaleY(${height ? reach / height : 0})`;

      const speed = Math.abs(y - lastY) / Math.max(8, now - lastTime);
      shake = wide ? shake + (Math.min(1, speed) - shake) * 0.25 : 0;
      if (shake < 0.02) shake = 0;
      lastY = y;
      lastTime = now;
      if (wide && bus.current) {
        bus.current.style.top = `${at}px`;
        bus.current.style.transform = shake
          ? `rotate(${(Math.sin(y / 17) * 1.4 * shake).toFixed(2)}deg) scale(${(1 + Math.sin(y / 11) * 0.02 * shake).toFixed(4)})`
          : "";
      }
      if (shake || (running && caughtUp < 1)) request();
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    request();
    const observer = new ResizeObserver(request);
    observer.observe(line);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [running, still, wide]);

  return (
    <div className='rail'>
      {joined && <div className='rail-joint' data-driven={running && !still} aria-hidden='true' />}
      <div className='rail-track' ref={track} aria-hidden='true'>
        <i className='rail-fill' ref={fill} />
        <svg className='rail-bus' ref={bus} data-running={running} viewBox='0 0 56 112'>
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
