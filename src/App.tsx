import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Header, type AppRoute } from './components/Header';
import { Footer } from './components/Footer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { Preloader } from './components/Preloader';
import { HomePage } from './pages/HomePage';
import { ServicosPage } from './pages/ServicosPage';
import { AgendarPage } from './pages/AgendarPage';
import { CrmPage } from './pages/CrmPage';
import { AcompanharPage } from './pages/AcompanharPage';

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'G30 Estética Automotiva | PPF, Películas, Som e Detalhamento em Goiânia',
  '/servicos': 'Serviços Automotivos no Setor Bueno, Goiânia | G30 Estética Automotiva',
  '/agendar': 'Agendar e Pedir Orçamento | G30 Estética Automotiva',
  '/painel-85': 'Painel Interno | G30 Estética Automotiva',
  '/acompanhar': 'Acompanhar Serviço no Box | G30 Estética Automotiva',
};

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

  // Update document title
  useEffect(() => {
    document.title = ROUTE_TITLES[route];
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
      </main>

      {!isCrm && <Footer currentRoute={route} onNavigate={navigate} />}
      {!isCrm && <WhatsAppFab />}
    </div>
  );
}

export default App;
