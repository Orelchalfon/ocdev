import { useReducedMotion } from "framer-motion";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { stopIds } from "../../config/site";
import { useLanguage } from "../../hooks/useLanguage";
import ErrorBoundary from "../ErrorBoundary";
import { buildRoute, Point, RouteShape } from "./geometry";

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

/** Where the bus waits before anyone picks a stop. */
const FIRST_STOP = 2;

interface Drawn {
  route: RouteShape;
  width: number;
  height: number;
  wide: boolean;
  stops: Point[];
}

const busScale = ({ wide, width }: Drawn) => (wide ? Math.min(1.12, width / 1290) : 0.5);
/** The scale at which the pictures in public/bus were taken. */
const STILL_SCALE = 1440 / 1290;

/**
 * The route line and its five stops. The stops are ordinary page elements; the
 * line and the bus are drawn from where the browser actually placed them, so
 * the same code serves both reading directions and every width.
 */
const HeroRoute = ({ stage, leaving }: { stage: HTMLElement | null; leaving: boolean }) => {
  const { c, other, language } = useLanguage();
  const still = useReducedMotion() ?? false;
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(FIRST_STOP);
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const [webgl] = useState(canUseWebGL);
  const [ready, setReady] = useState(false);
  const [load3d, setLoad3d] = useState(false);
  /** A picture of the bus stands in until, or instead of, the 3D one. */
  const [can3d] = useState(() => webgl && !savesData());
  const use3d = can3d && !still;

  useLayoutEffect(() => {
    if (!stage) return;

    const measure = () => {
      const box = stage.getBoundingClientRect();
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
          { x: last.x, y: box.height + 130 },
        ];
      } else {
        // Turns down in the page gutter, where the rail picks the line up.
        const inset = parseFloat(getComputedStyle(stage).paddingInlineEnd) / 2;
        const rail = forward > 0 ? box.width - inset : inset;
        corners = [
          { x: start, y: first.y },
          { x: rail, y: first.y },
          { x: rail, y: box.height + 70 },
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

  const choose = (index: number) => {
    setActive(index);
    if (use3d) setLoad3d(true);
  };

  const parked = use3d ? FIRST_STOP : active;

  return (
    <>
      {drawn && (
        <svg className='route-line' width={drawn.width} height={drawn.height} aria-hidden='true'>
          <path d={drawn.route.d} />
        </svg>
      )}

      <ul className='stops' aria-label={c.stops.label}>
        {stopIds.map((id, index) => (
          <li key={id} className='stop' data-active={index === active}>
            <button
              type='button'
              aria-pressed={index === active}
              onClick={() => choose(index)}
              onPointerEnter={(event) => event.pointerType === "mouse" && choose(index)}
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

      <p className='stop-detail' aria-live='polite'>
        <span>{c.timetable[stopIds[active]]}</span>
        <bdi>{c.stops[stopIds[active]].tools}</bdi>
      </p>

      {drawn && !ready && (!use3d || !drawn.wide) && (
        <img
          className='bus-still'
          src={`/bus/bus-${parked === stopIds.length - 1 && drawn.wide ? "down" : language === "he" ? "rtl" : "ltr"}.webp`}
          alt=''
          width={240}
          height={240}
          style={{
            left: drawn.stops[parked].x,
            top: drawn.stops[parked].y,
            transform: `translate(-50%, -50%) scale(${busScale(drawn) / STILL_SCALE})`,
          }}
        />
      )}

      {drawn && load3d && use3d && (
        <div className='route-bus' data-ready={ready} aria-hidden='true'>
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <BusScene
                key={language}
                route={drawn.route}
                active={active}
                leaving={leaving}
                scale={busScale(drawn)}
                from={drawn.wide ? null : FIRST_STOP}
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
