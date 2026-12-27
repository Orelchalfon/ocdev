import { StopId, stopIds } from "../../config/site";
import { useLanguage } from "../../hooks/useLanguage";

/** Which stops on the line a project actually used. */
const StopsServed = ({ served }: { served: StopId[] }) => {
  const { c } = useLanguage();
  return (
    <ol className='served' aria-label={c.work.served}>
      {stopIds.map((id) => {
        const on = served.includes(id);
        return (
          <li key={id} data-on={on}>
            <i aria-hidden='true' />
            <span>{c.stops[id].name}</span>
            {!on && <span className='sr-only'>, {c.work.notServed}</span>}
          </li>
        );
      })}
    </ol>
  );
};

export default StopsServed;
