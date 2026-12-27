import PageMeta from "../components/PageMeta";
import Rail from "../components/route/Rail";
import ArrowButton from "../components/ui/ArrowButton";
import { site } from "../config/site";
import { useLanguage } from "../hooks/useLanguage";

const About = () => {
  const { c } = useLanguage();
  return (
    <>
      <PageMeta page='about' />
      <Rail>
      <section className='page-head'>
        <div className='shell rail-shell'>
          <h1 className='title-xl'>{c.about.title}</h1>
          <p className='lede'>{c.about.p1}</p>
        </div>
      </section>
      <section className='band band-plain'>
        <div className='shell rail-shell about'>
          <p className='about-lead'>{c.about.p3}</p>
          <div>
            <p>{c.about.p2}</p>
            <h2>{c.about.linksTitle}</h2>
            <ul className='links'>
              <li><a className='link' href={site.github} target='_blank' rel='noopener noreferrer'>GitHub</a></li>
              <li><a className='link' href={site.linkedin} target='_blank' rel='noopener noreferrer'>LinkedIn</a></li>
            </ul>
          </div>
        </div>
      </section>
      </Rail>
      <section className='band band-end band-short'>
        <div className='shell closing'>
          <h2 className='title-lg'>{c.contact.title}</h2>
          <ArrowButton to='/contact'>{c.hero.cta}</ArrowButton>
        </div>
      </section>
    </>
  );
};

export default About;
