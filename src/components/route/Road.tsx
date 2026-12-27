import { forwardRef } from "react";

interface RoadProps {
  d: string;
  width: number;
  height: number;
}

/**
 * One road: black edges, a surface, and the part already driven. The forwarded
 * path is the driven part; `drawRoad` sets how far it reaches.
 */
const Road = forwardRef<SVGPathElement, RoadProps>(({ d, width, height }, driven) => (
  <svg className='road' width={width} height={height} aria-hidden='true'>
    <path className='road-edge' d={d} />
    <path className='road-base' d={d} />
    <path className='road-fill' d={d} pathLength={1} strokeDasharray='1 1' strokeDashoffset={1} ref={driven} />
  </svg>
));
Road.displayName = "Road";

export default Road;
