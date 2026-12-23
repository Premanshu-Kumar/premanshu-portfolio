import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { Footer } from './components/Footer';
import { Nav } from './components/Nav';
import { metaFor } from './lib/meta';
import { CaseStudy } from './pages/CaseStudy';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';

/** Moves scroll and focus on navigation, which a single-page app has to do itself. */
function useNavigationEffects() {
  const { pathname, hash } = useLocation();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    const first = previous.current === null;
    const changed = !first && previous.current !== pathname;
    previous.current = pathname;
    document.title = metaFor(pathname).title;
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView({ behavior: changed || first ? 'instant' : undefined });
      if (!first) target?.focus({ preventScroll: true });
    } else if (changed) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('main')?.focus({ preventScroll: true });
    }
  }, [pathname, hash]);
}

export function App() {
  useNavigationEffects();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
