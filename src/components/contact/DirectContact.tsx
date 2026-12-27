import { site } from "../../config/site";
import { useLanguage } from "../../hooks/useLanguage";

const DirectContact = ({ address = false }: { address?: boolean }) => {
  const { c } = useLanguage();
  return (
    <dl className='direct'>
      <div>
        <dt>{c.contact.email}</dt>
        <dd><a href={`mailto:${site.email}`} dir='ltr'>{site.email}</a></dd>
      </div>
      <div>
        <dt>{c.contact.phone}</dt>
        <dd><a href={site.phoneHref} dir='ltr'>{c.contact.phoneValue}</a></dd>
      </div>
      {address && (
        <div>
          <dt>{c.contact.address}</dt>
          <dd>
            <bdi>{c.contact.addressValue}</bdi>
            <a className='direct-map' href={site.mapHref} target='_blank' rel='noopener noreferrer'>
              {c.contact.map}
            </a>
          </dd>
        </div>
      )}
    </dl>
  );
};

export default DirectContact;
