import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import PageMeta from "../components/PageMeta";
import Rail from "../components/route/Rail";
import Projects from "../components/work/Projects";
import { useLanguage } from "../hooks/useLanguage";

const Portfolio = () => {
  const { c } = useLanguage();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, [hash]);

  return (
    <>
      <PageMeta page='portfolio' />
      <Rail>
      <section className='page-head'>
        <div className='shell rail-shell'>
          <h1 className='title-xl'>{c.portfolio.title}</h1>
          <p className='lede'>{c.portfolio.intro}</p>
        </div>
      </section>
      <section className='band band-work'>
        <div className='shell rail-shell'>
          <h2 className='sr-only'>{c.nav.portfolio}</h2>
          <Projects />
        </div>
      </section>
      </Rail>
      <section className='band band-end band-short'>
        <div className='shell closing'>
          <h2 className='title-lg'>{c.contact.title}</h2>
          <Link className='btn' to='/contact'>{c.hero.cta}</Link>
        </div>
      </section>
    </>
  );
};

export default Portfolio;
