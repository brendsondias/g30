import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Header, type AppRoute } from './components/Header';
import { Footer } from './components/Footer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { Preloader } from './components/Preloader';
import { HomePage } from './pages/HomePage';

const ServicosPage = lazy(() => import('./pages/ServicosPage').then((m) => ({ default: m.ServicosPage })));
const AgendarPage = lazy(() => import('./pages/AgendarPage').then((m) => ({ default: m.AgendarPage })));
const CrmPage = lazy(() => import('./pages/CrmPage').then((m) => ({ default: m.CrmPage })));
const AcompanharPage = lazy(() => import('./pages/AcompanharPage').then((m) => ({ default: m.AcompanharPage })));

const SITE_ORIGIN = 'https://g30-six.vercel.app';

interface RouteSeoMeta {
  title: string;
  description: string;
  robots: string;
}

const ROUTE_META: Record<AppRoute, RouteSeoMeta> = {
  '/': {
    title: 'G30 Estética Automotiva | PPF e Som no Setor Bueno, Goiânia',
    description:
      'PPF, Window Blue, vitrificação cerâmica, som automotivo e CarPlay no Setor Bueno, Goiânia. Estúdio climatizado, leva e traz e até 6x. Peça seu orçamento.',
    robots: 'index, follow, max-image-preview:large',
  },
  '/servicos': {
    title: 'Serviços no Setor Bueno, Goiânia | G30 Estética Automotiva',
    description:
      'Conheça os serviços da G30 em Goiânia: PPF, Window Blue, vitrificação, CarPlay, som automotivo, higienização de couro, oxi-sanitização e polimento.',
    robots: 'index, follow, max-image-preview:large',
  },
  '/agendar': {
    title: 'Agendar e Pedir Orçamento | G30 Estética Automotiva Goiânia',
    description:
      'Simule seu orçamento e agende PPF, Window Blue, vitrificação ou som automotivo na G30 Estética Automotiva no Setor Bueno, Goiânia.',
    robots: 'index, follow, max-image-preview:large',
  },
  '/painel-85': {
    title: 'Painel Interno | G30 Estética Automotiva',
    description: 'Área interna de gestão de ordens de serviço da G30 Estética Automotiva.',
    robots: 'noindex, nofollow',
  },
  '/acompanhar': {
    title: 'Acompanhar Serviço no Box | G30 Estética Automotiva',
    description: 'Acompanhamento de ordem de serviço no box da G30 Estética Automotiva.',
    robots: 'noindex, nofollow',
  },
};

function setMetaTag(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

function normalizeRoute(pathname: string): AppRoute {
  if (pathname === '/servicos') return '/servicos';
  if (pathname === '/agendar') return '/agendar';
  if (pathname === '/painel-85') return '/painel-85';
  if (pathname === '/acompanhar') return '/acompanhar';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => normalizeRoute(window.location.pathname));
  const [focusedServiceId, setFocusedServiceId] = useState<string | undefined>(undefined);
  const [scheduleServiceId, setScheduleServiceId] = useState<string | undefined>(undefined);
  const lenisRef = useRef<Lenis | null>(null);

  // Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let raf = 0;
    function frame(time: number) {
      lenis.raf(time);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Sync browser back/forward
  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update document SEO metadata per route
  useEffect(() => {
    const meta = ROUTE_META[route];
    const canonicalUrl = `${SITE_ORIGIN}${route === '/' ? '/' : route}`;
    document.title = meta.title;
    setMetaTag('meta[name="description"]', meta.description);
    setMetaTag('meta[name="robots"]', meta.robots);
    setMetaTag('meta[property="og:title"]', meta.title);
    setMetaTag('meta[property="og:description"]', meta.description);
    setMetaTag('meta[property="og:url"]', canonicalUrl);
    const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.setAttribute('href', canonicalUrl);
  }, [route]);

  const navigate = (nextRoute: AppRoute, serviceId?: string) => {
    if (nextRoute === '/servicos') {
      setFocusedServiceId(serviceId);
    }
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    lenisRef.current?.scrollTo(0, { immediate: true });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleScheduleWithService = (serviceId: string) => {
    setScheduleServiceId(serviceId);
    navigate('/agendar');
  };

  const isCrm = route === '/painel-85';

  return (
    <div className="min-h-screen bg-black text-[#F5F1EA]">
      <Preloader />
      {!isCrm && <Header currentRoute={route} onNavigate={navigate} />}

      <main>
        <Suspense fallback={<div className="min-h-screen bg-black" />}>
          {route === '/' && <HomePage onNavigate={navigate} />}
          {route === '/servicos' && (
            <ServicosPage
              initialServiceId={focusedServiceId}
              onNavigate={navigate}
              onScheduleWithService={handleScheduleWithService}
            />
          )}
          {route === '/agendar' && <AgendarPage preselectedServiceId={scheduleServiceId} />}
          {route === '/painel-85' && <CrmPage onNavigate={navigate} />}
          {route === '/acompanhar' && <AcompanharPage />}
        </Suspense>
      </main>

      {!isCrm && <Footer currentRoute={route} onNavigate={navigate} />}
      {!isCrm && <WhatsAppFab />}
    </div>
  );
}

export default App;
