import { useCallback, useEffect, useState } from 'react';
import { SvgSprite } from './components/SvgSprite';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { TrustAndStatement } from './components/TrustAndStatement';
import { Treatments } from './components/Treatments';
import { Whitening } from './components/Whitening';
import { CareAndVisit } from './components/CareAndVisit';
import { ResultsAndTeam } from './components/ResultsAndTeam';
import { ReviewsAndPricing } from './components/ReviewsAndPricing';
import { FaqEmergencyBook } from './components/FaqEmergencyBook';
import { HubPage } from './components/HubPages';
import { Footer } from './components/Footer';
import { useCdgMotion } from './hooks/useCdgMotion';
import { normalizeRoute, ROUTE_META, type RoutePath } from './utils/cdg';

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() =>
    normalizeRoute(window.location.pathname),
  );

  useCdgMotion(route);

  useEffect(() => {
    const meta = ROUTE_META[route];
    document.title = meta.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
  }, [route]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (path: RoutePath, hash?: string) => {
      const targetUrl = hash ? `${path}#${hash}` : path;
      const sameRoute = path === route;

      if (window.location.pathname !== path || (hash && window.location.hash !== `#${hash}`)) {
        window.history.pushState({}, '', targetUrl);
      }

      if (!sameRoute) {
        setRoute(path);
      }

      window.setTimeout(() => {
        if (hash) {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: sameRoute ? 'smooth' : 'auto' });
      }, sameRoute ? 0 : 80);
    },
    [route],
  );

  return (
    <>
      <SvgSprite />
      <Header onNavigate={navigate} />
      {route === '/' ? (
        <main id="top">
          <Hero />
          <TrustAndStatement />
          <Treatments />
          <Whitening />
          <CareAndVisit />
          <ResultsAndTeam />
          <ReviewsAndPricing onNavigate={navigate} />
          <FaqEmergencyBook onNavigate={navigate} />
        </main>
      ) : (
        <HubPage route={route} onNavigate={navigate} />
      )}
      <Footer onNavigate={navigate} />
    </>
  );
}
