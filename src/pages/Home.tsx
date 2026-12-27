import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ContactForm from "../components/contact/ContactForm";
import { goToForm } from "../components/contact/goToForm";
import DirectContact from "../components/contact/DirectContact";
import Icon from "../components/Icon";
import PageMeta from "../components/PageMeta";
import HeroRoute from "../components/route/HeroRoute";
import Rail from "../components/route/Rail";
import Timetable from "../components/Timetable";
import Projects from "../components/work/Projects";
import { useLanguage } from "../hooks/useLanguage";
import { useWideScreen } from "../hooks/useWideScreen";

const Home = () => {
  const { c } = useLanguage();
  const wide = useWideScreen();
  /** Held in state so the route is measured once the section is really in the page. */
  const [hero, setHero] = useState<HTMLElement | null>(null);
  const [idea, setIdea] = useState("");
  /** Changing the key hands the visitor's first words to a fresh form. */
  const [started, setStarted] = useState({ key: 0, message: "" });

  /** One bus: it leaves the hero as the line below takes over. */
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const check = () => {
      if (hero) setLeaving(hero.getBoundingClientRect().bottom < window.innerHeight * 0.62);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [hero]);

  const start = (event: FormEvent) => {
    event.preventDefault();
    setStarted((current) => ({ key: current.key + 1, message: idea }));
    requestAnimationFrame(() => goToForm(idea.trim() ? "name" : "message"));
  };

  /** Phones show the start panel above the stops, so the reading and Tab order follow. */
  const route = <HeroRoute key='route' stage={hero} leaving={leaving} />;
  const startPanel = (
    <div className='hero-foot' key='start'>
      <form className='start' onSubmit={start}>
        <label htmlFor='idea'>{c.hero.ask}</label>
        <div>
          <input
            id='idea'
            name='idea'
            dir={idea ? "auto" : undefined}
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            placeholder={c.hero.placeholder}
            autoComplete='off'
          />
          <button type='submit' className='btn'>{c.hero.cta}</button>
        </div>
      </form>
    </div>
  );

  return (
    <>
      <PageMeta page='home' />

      <section className='hero' ref={setHero}>
        <h1>
          <span>{c.hero.line1}</span> <span>{c.hero.line2}</span>
        </h1>
        <p className='hero-intro'>{c.hero.intro}</p>
        <Link className='hero-phone' to='/portfolio'>
          <img src='/work/kasp-phone.webp' alt={c.work.kasp.altPhone} width={780} height={1560} />
          <span>
            {c.work.all}
            <Icon name='arrow' flip />
          </span>
          <small>{c.work.kasp.caption}</small>
        </Link>
        {wide ? [route, startPanel] : [startPanel, route]}
      </section>

      <Rail running={leaving}>
        <section className='band band-work' id='portfolio'>
          <div className='shell rail-shell'>
            <h2 className='title-lg'>{c.work.title}</h2>
            <p className='lede'>{c.work.intro}</p>
            <Projects brief />
            <Link className='link all-work' to='/portfolio'>
              {c.work.all}
              <Icon name='arrow' flip />
            </Link>
          </div>
        </section>

        <section className='band band-ground'>
          <div className='shell rail-shell'>
            <h2 className='title-lg'>{c.timetable.title}</h2>
            <p className='lede'>{c.timetable.intro}</p>
            <Timetable />
            <Link className='link' to='/services'>
              {c.timetable.more}
              <Icon name='arrow' flip />
            </Link>
          </div>
        </section>

        <section className='band'>
          <div className='shell rail-shell person'>
            <img
              className='person-photo'
              src='/work/orel.webp'
              alt={c.about.photoAlt}
              width={796}
              height={796}
              loading='lazy'
              decoding='async'
            />
            <div>
              <h2 className='title-lg'>{c.about.title}</h2>
              <p className='lede'>{c.about.home}</p>
              <Link className='link' to='/about'>
                {c.nav.about}
                <Icon name='arrow' flip />
              </Link>
            </div>
          </div>
        </section>
      </Rail>

      <section className='band band-end' id='contact'>
        <div className='shell contact-grid'>
          <div className='contact-head'>
            <h2 className='title-lg'>{c.contact.title}</h2>
            <p className='lede'>{c.contact.intro}</p>
          </div>
          <ContactForm key={started.key} initialMessage={started.message} />
          <div className='contact-direct'>
            <DirectContact />
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
