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
import { SessionPlannerPage } from './components/SessionPlannerPage';
import { Footer } from './components/Footer';
import { useCdgMotion } from './hooks/useCdgMotion';
import { normalizeRoute, ROUTE_META, type RoutePath } from './utils/cdg';

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() =>
    normalizeRoute(window.location.pathname),
  );
  const [plannerInitialMode, setPlannerInitialMode] = useState<'month' | 'schedule' | '3d'>(() =>
    window.location.hash === '#3d' ? '3d' : 'month',
  );

  useCdgMotion(route);

  useEffect(() => {
    const rawPath = window.location.pathname;
    const normalized = normalizeRoute(rawPath);
    if (rawPath !== normalized && !(rawPath === `${normalized}/` && normalized !== '/')) {
      window.history.replaceState({}, '', `${normalized}${window.location.hash}`);
    }
    const initialHash = window.location.hash.slice(1);
    if (normalized === '/' && initialHash) {
      window.setTimeout(() => {
        const el = document.getElementById(initialHash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 140);
    }
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[route];
    document.title = meta.title;
    const setMeta = (selector: string, attr: string, value: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[property="og:url"]', 'content', meta.canonical);
    setMeta('meta[name="twitter:title"]', 'content', meta.title);
    setMeta('meta[name="twitter:description"]', 'content', meta.description);
    setMeta('link[rel="canonical"]', 'href', meta.canonical);
  }, [route]);

  useEffect(() => {
    const onPopState = () => {
      const rawPath = window.location.pathname;
      const next = normalizeRoute(rawPath);
      if (rawPath !== next && !(rawPath === `${next}/` && next !== '/')) {
        window.history.replaceState({}, '', `${next}${window.location.hash}`);
      }
      if (next === '/planner') {
        setPlannerInitialMode(window.location.hash === '#3d' ? '3d' : 'month');
      }
      setRoute(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (path: RoutePath, hash?: string) => {
      const targetUrl = hash ? `${path}#${hash}` : path;
      const sameRoute = path === route;

      const currentFull = `${window.location.pathname}${window.location.hash}`;
      if (currentFull !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }

      if (path === '/planner') {
        setPlannerInitialMode(hash === '3d' ? '3d' : 'month');
      }

      if (!sameRoute) {
        setRoute(path);
      }

      window.setTimeout(() => {
        if (path === '/' && hash) {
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
          <Hero onNavigate={navigate} />
          <TrustAndStatement />
          <Treatments onNavigate={navigate} />
          <Whitening onNavigate={navigate} />
          <CareAndVisit />
          <ResultsAndTeam />
          <ReviewsAndPricing onNavigate={navigate} />
          <FaqEmergencyBook onNavigate={navigate} />
        </main>
      ) : route === '/planner' ? (
        <SessionPlannerPage
          key={plannerInitialMode}
          onNavigate={navigate}
          initialMode={plannerInitialMode}
        />
      ) : (
        <HubPage route={route} onNavigate={navigate} />
      )}
      {route === '/' && <Footer onNavigate={navigate} />}
    </>
  );
}
