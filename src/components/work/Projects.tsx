import { projectStops, site } from "../../config/site";
import { useLanguage } from "../../hooks/useLanguage";
import Icon from "../Icon";
import StopsServed from "../route/StopsServed";

const ProjectLink = ({ href, label, project }: { href: string; label: string; project: string }) => {
  const { c } = useLanguage();
  return (
    <a className='link' href={href} target='_blank' rel='noopener noreferrer'>
      {label}
      <span className='sr-only'>
        : {project} ({c.work.newTab})
      </span>
      <Icon name='arrow' flip />
    </a>
  );
};

const Stack = ({ tools }: { tools: string }) => {
  const { c } = useLanguage();
  return (
    <p className='project-stack'>
      {c.work.stack} <bdi>{tools}</bdi>
    </p>
  );
};

/** Home shows the short version; Portfolio adds the feature screens. */
const Projects = ({ brief = false }: { brief?: boolean }) => {
  const { c } = useLanguage();
  const { kasp } = c.work;

  return (
    <div className='projects'>
      <article className='project project-kasp' id='kasp'>
        <div className='project-head'>
          <h3>
            {kasp.name} <span className='status status-live'>{kasp.status}</span>
          </h3>
          <p className='project-summary'>{kasp.summary}</p>
        </div>
        <figure>
          <a className={brief ? "screens" : "screens screens-single"} href={site.kasp} target='_blank' rel='noopener noreferrer'>
            <img className='screen-wide' src='/work/kasp.webp' alt={kasp.alt} width={1360} height={620} loading='lazy' />
            {/* Phones show one screen, so it is the one that says what Kasp is. */}
            <picture>
              <source media='(max-width: 820px)' srcSet='/work/kasp-phone.webp' />
              <img className='screen-phone' src='/work/kasp-phone-quiz.webp' alt={kasp.altPhone} width={780} height={1560} loading='lazy' />
            </picture>
            <span className='sr-only'>
              {c.work.live} ({c.work.newTab})
            </span>
          </a>
          <figcaption>{kasp.caption}</figcaption>
        </figure>
        <div className='project-body'>
          <div className='links'>
            <ProjectLink href={site.kasp} label={c.work.live} project={kasp.name} />
          </div>
          <p>{kasp.detail}</p>
          <Stack tools={kasp.stack} />
          <StopsServed served={projectStops.kasp} />
        </div>
        {!brief && (
          <ul className='features'>
            {kasp.features.map(({ image, title, text, alt }) => (
              <li key={image}>
                <div>
                  <h4>{title}</h4>
                  <p>{text}</p>
                </div>
                <img src={`/work/kasp-${image}.webp`} alt={alt} width={780} height={860} loading='lazy' />
              </li>
            ))}
          </ul>
        )}
      </article>
    </div>
  );
};

export default Projects;
