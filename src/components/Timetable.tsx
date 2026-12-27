import { stopIds } from "../config/site";
import { useLanguage } from "../hooks/useLanguage";

const Timetable = () => {
  const { c } = useLanguage();
  return (
    <table className='timetable'>
      <thead className='sr-only'>
        <tr>
          <th scope='col'>{c.timetable.stop}</th>
          <th scope='col'>{c.timetable.what}</th>
          <th scope='col'>{c.timetable.tools}</th>
        </tr>
      </thead>
      <tbody>
        {stopIds.map((id) => (
          <tr key={id}>
            <th scope='row'>{c.stops[id].name}</th>
            <td>{c.timetable[id]}</td>
            <td className='timetable-tools'>
              <bdi>{c.stops[id].tools}</bdi>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default Timetable;
