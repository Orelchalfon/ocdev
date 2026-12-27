import ContactForm from "../components/contact/ContactForm";
import DirectContact from "../components/contact/DirectContact";
import PageMeta from "../components/PageMeta";
import { useLanguage } from "../hooks/useLanguage";

const Contact = () => {
  const { c } = useLanguage();
  return (
    <>
      <PageMeta page='contact' />
      <section className='page-head contact-page'>
        <div className='shell contact-grid'>
          <div className='contact-head'>
            <h1 className='title-lg'>{c.contact.title}</h1>
            <p className='lede'>{c.contact.intro}</p>
          </div>
          <ContactForm />
          <div className='contact-direct'>
            <h2 className='direct-title'>{c.contact.directTitle}</h2>
            <DirectContact address />
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
