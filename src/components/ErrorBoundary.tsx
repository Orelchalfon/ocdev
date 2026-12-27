import { Component, ErrorInfo, ReactNode } from "react";
import { useLanguage } from "../hooks/useLanguage";

const ErrorPage = () => {
  const { c } = useLanguage();
  return (
    <section className='page-head'>
      <div className='shell'>
        <h1 className='title-xl'>{c.error.title}</h1>
        <p className='lede'>{c.error.description}</p>
        <div className='actions'>
          <button type='button' className='btn' onClick={() => window.location.reload()}>
            {c.error.reload}
          </button>
          <a className='btn btn-quiet' href='/'>
            {c.notFound.home}
          </a>
        </div>
      </div>
    </section>
  );
};

class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page error:", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.fallback === undefined ? <ErrorPage /> : this.props.fallback;
  }
}

export default ErrorBoundary;
