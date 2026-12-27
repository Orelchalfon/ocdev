import { useState } from "react";
import PageMeta from "../components/PageMeta";
import ServicesRoad from "../components/route/ServicesRoad";
import ArrowButton from "../components/ui/ArrowButton";
import { StopId, stopIds } from "../config/site";
import { useLanguage } from "../hooks/useLanguage";

const Services = () => {
  const { c } = useLanguage();
  const { services } = c;
  const [stage, setStage] = useState<HTMLElement | null>(null);
  const byStop = stopIds
    .map((id: StopId) => ({ id, items: services.items.filter((item) => item.stop === id) }))
    .filter((group) => group.items.length);

  return (
    <>
      <PageMeta page='services' />
      <div className='road-stage' ref={setStage}>
      <ServicesRoad stage={stage} />
      <section className='page-head services-head'>
        <div className='shell'>
          <h1 className='title-xl'>{services.title}</h1>
          <p className='lede'>{services.intro}</p>
        </div>
      </section>

      <section className='band band-plain'>
        <div className='shell'>
          <ol className='line-list'>
            {byStop.map(({ id, items }) => (
              <li key={id}>
                <h2>{c.stops[id].name}</h2>
                <div>
                  {items.map((item) => (
                    <div key={item.title} className='line-item'>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      </div>

      <section className='band band-green'>
        <div className='shell'>
          <h2 className='title-lg'>{services.extraTitle}</h2>
          <div className='pair'>
            {[services.consulting, services.performance, services.maintenance].map((item) => (
              <div key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='band band-end band-short'>
        <div className='shell closing'>
          <h2 className='title-lg'>{c.contact.title}</h2>
          <ArrowButton to='/contact'>{c.hero.cta}</ArrowButton>
        </div>
      </section>
    </>
  );
};

export default Services;
