import { MotionValue, useReducedMotion, useSpring } from "framer-motion";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { stopIds } from "../../config/site";
import { useLanguage } from "../../hooks/useLanguage";
import ErrorBoundary from "../ErrorBoundary";
import { buildRoute, drawRoad, follow, handOver, Point, RouteShape, sampleRoute } from "./geometry";
import Road from "./Road";

const BusScene = lazy(() => import("./BusScene"));

const canUseWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
};

const savesData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ?? false;

interface Drawn {
  route: RouteShape;
  width: number;
  height: number;
  wide: boolean;
  stops: Point[];
}

/** How far the line runs on below the panel, so the bus drives out of sight. */
const TAIL = { wide: 130, narrow: 70 };

const busScale = ({ wide, width }: Drawn) => (wide ? Math.min(1.12, width / 1290) : 0.5);
/** The scale at which the pictures in public/bus were taken. */
const STILL_SCALE = 1440 / 1290;
/** Where the bus stands at each stop. At the first it pulls up just far enough to be wholly in view. */
const standAt = (drawn: Drawn) =>
  drawn.route.stops.map((at, index) => (index ? at : Math.max(at, 60 + 92 * busScale(drawn) + (drawn.wide ? 14 : 2))));

/**
 * The route line and its five stops. The stops are ordinary page elements; the
 * line and the bus are drawn from where the browser actually placed them, so
 * the same code serves both reading directions and every width.
 */
interface HeroRouteProps {
  stage: HTMLElement | null;
  /** Told how much of the bus has driven off the panel, 0 to 1. */
  gone: MotionValue<number>;
  onLeave: (gone: boolean) => void;
}

const HeroRoute = ({ stage, gone, onLeave }: HeroRouteProps) => {
  const { c, other, language } = useLanguage();
  const still = useReducedMotion() ?? false;
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const [webgl] = useState(canUseWebGL);
  const [ready, setReady] = useState(false);
  const [load3d, setLoad3d] = useState(false);
  /** A picture of the bus stands in until, or instead of, the 3D one. */
  const [can3d] = useState(() => webgl && !savesData());
  const use3d = can3d && !still;

  /** The bus's place on the line, 0 to 1. The road, the picture and the 3D bus all follow it. */
  // Heavy enough to pull away and brake like a bus, damped so it never rolls back past a stop.
  const travel = useSpring(0, { stiffness: 80, damping: 20, mass: 1.2, restDelta: 0.0003, restSpeed: 0.001 });
  const driven = useRef<SVGPathElement>(null);
  const across = useRef<HTMLImageElement>(null);
  const down = useRef<HTMLImageElement>(null);
  /** A stop someone picked. It holds the bus until the next scroll. */
  const [picked, setPicked] = useState<number | null>(null);
  const pickedAt = useRef({ time: 0, y: 0 });
  const scrolledAt = useRef(-1000);
  const placedFor = useRef("");

  useLayoutEffect(() => {
    if (!stage) return;

    const measure = () => {
      const box = stage.getBoundingClientRect();
      stage.style.setProperty("--hero-h", `${box.height}px`);
      const stops: Point[] = [];
      for (const dot of dots.current) {
        if (!dot) return;
        const rect = dot.getBoundingClientRect();
        stops.push({ x: rect.left + rect.width / 2 - box.left, y: rect.top + rect.height / 2 - box.top });
      }
      const [first, last] = [stops[0], stops[stops.length - 1]];
      const wide = last.y - first.y > 4;
      const forward = last.x >= first.x ? 1 : -1;
      const start = forward > 0 ? -60 : box.width + 60;

      let corners: Point[];
      if (wide) {
        const drop = Math.min(130, (last.y - first.y) * 0.62);
        corners = [
          { x: start, y: first.y },
          { x: last.x - forward * drop, y: first.y },
          { x: last.x, y: first.y + drop },
          { x: last.x, y: box.height + TAIL.wide },
        ];
      } else {
        // Turns down exactly over the road that continues below the panel.
        const below = stage.parentElement?.querySelector(".pin-road")?.getBoundingClientRect();
        const rail = below ? below.left + below.width / 2 - box.left : forward > 0 ? box.width - 16 : 16;
        corners = [
          { x: start, y: first.y },
          { x: rail, y: first.y },
          { x: rail, y: box.height + TAIL.narrow },
        ];
      }
      setDrawn({ route: buildRoute(corners, wide ? 110 : 26, stops), width: box.width, height: box.height, wide, stops });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [stage, language]);

  // The 3D library is heavy. Wide screens fetch it once the page has painted;
  // phones only when someone picks a stop.
  const wide = drawn?.wide;
  useEffect(() => {
    if (!use3d || !wide) return;
    const timer = window.setTimeout(() => setLoad3d(true), 250);
    return () => window.clearTimeout(timer);
  }, [use3d, wide]);

  // Scrolling, or a picked stop, sets where the bus should be.
  useEffect(() => {
    if (!stage || !drawn) return;
    const { route, width } = drawn;
    const stands = standAt(drawn);
    const total = route.lengths[route.lengths.length - 1];

    const goal = () => {
      if (picked !== null) return stands[picked] / total;
      if (still) return stands[0] / total;
      const view = window.innerHeight;
      // The panel holds still for the length of the pin while the bus calls at every stop,
      // then moves on, and the bus drives off its end.
      const pin = (stage.parentElement ?? stage).getBoundingClientRect();
      const from = pin.top + window.scrollY - (parseFloat(getComputedStyle(stage).top) || 0);
      const held = pin.height - stage.offsetHeight;
      const calls = [0.04, 0.25, 0.47, 0.69, 0.9].map((part) => from + held * part);
      return follow(window.scrollY, [...calls, from + held + view * 0.45], [...stands, total]) / total;
    };
    const aim = () => (still ? travel.jump(goal()) : travel.set(goal()));

    // A first drawing, a new width or a new language places the bus; nothing drives there.
    const place = `${language} ${width}`;
    if (placedFor.current !== place) {
      placedFor.current = place;
      travel.jump(goal());
    } else aim();

    const onScroll = () => {
      const now = performance.now();
      scrolledAt.current = now;
      if (picked === null) return aim();
      // Focus can scroll the page by itself; that is not the visitor driving on.
      if (now - pickedAt.current.time < 500) pickedAt.current.y = window.scrollY;
      else if (Math.abs(window.scrollY - pickedAt.current.y) > 8) setPicked(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", aim);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", aim);
    };
  }, [stage, drawn, picked, still, travel, language]);

  // Whatever moves the bus, the page follows it here without rendering again.
  useLayoutEffect(() => {
    if (!drawn) return;
    const { route, height, wide } = drawn;
    const total = route.lengths[route.lengths.length - 1];
    const edge = total - (wide ? TAIL.wide : TAIL.narrow);

    const show = (place: number) => {
      const at = place * total;
      drawRoad(driven.current, place);
      const leaving = handOver(at - edge, busScale(drawn), wide);
      const size = leaving.size / STILL_SCALE;
      gone.set(leaving.gone);
      onLeave(leaving.gone === 1);
      if (picked === null) {
        let reached = 0;
        while (reached < route.stops.length - 1 && at >= route.stops[reached + 1] - 14) reached++;
        setActive(reached);
      }
      if (!across.current || !down.current) return;
      const { x, y, dx, dy } = sampleRoute(route, at);
      const bump = Math.sin(at / 7) * 1.5 * Math.min(1, Math.abs(travel.getVelocity() * total) / 260);
      const turned = Math.abs(dy) > Math.abs(dx);
      for (const [image, shown] of [[across.current, !turned], [down.current, turned]] as const) {
        image.style.visibility = shown && y < height + 60 ? "visible" : "hidden";
        image.style.transform = `translate(${x.toFixed(1)}px, ${(y + bump).toFixed(1)}px) translate(-50%, -50%) scale(${size})`;
      }
    };
    show(travel.get());
    return travel.on("change", show);
  }, [drawn, picked, ready, travel, gone, onLeave]);

  const choose = (index: number) => {
    pickedAt.current = { time: performance.now(), y: window.scrollY };
    setPicked(index);
    setActive(index);
    if (use3d) setLoad3d(true);
  };
  /** Stops also slide under a resting mouse while the page scrolls; that is not a choice. */
  const hover = (index: number) => {
    if (performance.now() - scrolledAt.current > 300) choose(index);
  };

  return (
    <>
      {drawn && <Road d={drawn.route.d} width={drawn.width} height={drawn.height} ref={driven} />}

      <ul className='stops' aria-label={c.stops.label}>
        {stopIds.map((id, index) => (
          <li key={id} className='stop' data-active={index === active}>
            <button
              type='button'
              aria-pressed={index === active}
              onClick={() => choose(index)}
              onPointerEnter={(event) => event.pointerType === "mouse" && hover(index)}
              onFocus={() => choose(index)}
            >
              <span className='stop-dot' ref={(node) => (dots.current[index] = node)} />
              <span className='plate'>
                <span className='plate-name'>{c.stops[id].name}</span>
                <span className='plate-other' lang={language === "en" ? "he" : "en"} aria-hidden='true'>
                  {other.stops[id].name}
                </span>
                <span className='plate-tools'>
                  <bdi>{c.stops[id].tools}</bdi>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <p className='stop-detail' aria-live={picked === null ? "off" : "polite"}>
        <span>{c.timetable[stopIds[active]]}</span>
        <bdi>{c.stops[stopIds[active]].tools}</bdi>
      </p>

      {drawn && !ready && (!use3d || !drawn.wide) && (
        <>
          <img className='bus-still' ref={across} src={`/bus/bus-${language === "he" ? "rtl" : "ltr"}.webp`} alt='' width={240} height={240} />
          <img className='bus-still' ref={down} src='/bus/bus-down.webp' alt='' width={240} height={240} />
        </>
      )}

      {drawn && load3d && use3d && (
        <div className='route-bus' data-ready={ready} aria-hidden='true'>
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <BusScene
                key={language}
                route={drawn.route}
                travel={travel}
                scale={busScale(drawn)}
                edge={drawn.wide ? TAIL.wide : TAIL.narrow}
                wide={drawn.wide}
                onReady={() => setReady(true)}
              />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}
    </>
  );
};

export default HeroRoute;
