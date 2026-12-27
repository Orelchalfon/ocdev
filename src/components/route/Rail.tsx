import { ReactNode } from "react";

/** The route line carried down the page, with a bus that rides it as you scroll. */
const Rail = ({ children, running = true }: { children: ReactNode; running?: boolean }) => (
  <div className='rail'>
    <div className='rail-track' aria-hidden='true'>
      <svg className='rail-bus' data-running={running} viewBox='0 0 56 112'>
        <rect x='3' y='3' width='50' height='106' rx='13' fill='#00805f' />
        <rect x='8' y='10' width='40' height='84' rx='7' fill='#fff' />
        <rect x='17' y='24' width='22' height='26' rx='3' fill='#d9e4e1' />
        <path d='M9 97h38l-3 7H12z' fill='#1b1638' />
        <circle cx='13' cy='107' r='3' fill='#fff6d0' />
        <circle cx='43' cy='107' r='3' fill='#fff6d0' />
      </svg>
    </div>
    {children}
  </div>
);

export default Rail;
