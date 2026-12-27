import { Link, useNavigate } from "react-router-dom";
import PageMeta from "../components/PageMeta";
import { useLanguage } from "../hooks/useLanguage";

const NotFound = () => {
  const { c } = useLanguage();
  const navigate = useNavigate();
  return (
    <>
      <PageMeta page='notFound' />
      <section className='page-head lost'>
        <div className='shell'>
          <div className='lost-line' aria-hidden='true'><i /><i /><i data-missing /><i /></div>
          <h1 className='title-xl'>{c.notFound.title}</h1>
          <p className='lede'>{c.notFound.description}</p>
          <div className='actions'>
            <Link className='btn' to='/'>{c.notFound.home}</Link>
            <button type='button' className='btn btn-quiet' onClick={() => navigate(-1)}>{c.notFound.back}</button>
          </div>
        </div>
      </section>
    </>
  );
};

export default NotFound;
