import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Home, Trophy, Wallet, User } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { ThemeProvider } from './context/ThemeContext.js';
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';
import { PageView } from './views/PageView.js';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { applyPublicPageSeo, syncEntityGraphJsonLd } from './lib/seo.js';
import { STATIC_LEGAL_SLUGS } from './lib/staticPages.js';
import { apiRequest } from './lib/api.js';
import { ensureFirestoreConnectionTested } from './lib/firebase.js';
import { useDevice } from './lib/device.js';
import { LanguageProvider, useLanguage } from './context/LanguageContext.js';

const AuthModal = lazy(() =>
  import('./components/AuthModal.js').then((m) => ({ default: m.AuthModal }))
);
const HomeView = lazy(() =>
  import('./views/HomeView.js').then((m) => ({ default: m.HomeView }))
);
const TournamentsView = lazy(() =>
  import('./views/TournamentsView.js').then((m) => ({ default: m.TournamentsView }))
);
const TournamentDetailView = lazy(() =>
  import('./views/TournamentDetailView.js').then((m) => ({ default: m.TournamentDetailView }))
);
const LiveRoomsView = lazy(() =>
  import('./views/LiveRoomsView.js').then((m) => ({ default: m.LiveRoomsView }))
);
const LeaderboardView = lazy(() =>
  import('./views/LeaderboardView.js').then((m) => ({ default: m.LeaderboardView }))
);
const AboutView = lazy(() =>
  import('./views/AboutView.js').then((m) => ({ default: m.AboutView }))
);
const FaqView = lazy(() =>
  import('./views/FaqView.js').then((m) => ({ default: m.FaqView }))
);
const DashboardView = lazy(() =>
  import('./views/DashboardView.js').then((m) => ({ default: m.DashboardView }))
);
const AdminPanelView = lazy(() =>
  import('./views/admin/AdminPanelView.js').then((m) => ({ default: m.AdminPanelView }))
);

function resolveRouteFromLocation(): { view: string; params: Record<string, any> } {
  if (typeof window === 'undefined') return { view: 'home', params: {} };
  const hashRoute = window.location.hash.replace(/^#/, '');
  const rawRoute = hashRoute && hashRoute.startsWith('/') ? hashRoute : window.location.pathname;
  const route = rawRoute.replace(/\/+$/, '') || '/';

  if (route.startsWith('/tournament/')) {
    const id = route.replace('/tournament/', '').trim();
    if (id) {
      return { view: 'tournament-detail', params: { id } };
    }
  } else if (route.startsWith('/page/')) {
    const slug = route.replace('/page/', '').trim();
    return { view: 'page', params: { slug } };
  } else if (route === '/about') {
    return { view: 'about', params: {} };
  } else if (route === '/tournaments') {
    return { view: 'tournaments', params: {} };
  } else if (route === '/live-rooms') {
    return { view: 'live-rooms', params: {} };
  } else if (route === '/leaderboard') {
    return { view: 'leaderboard', params: {} };
  } else if (route === '/faq') {
    return { view: 'faq', params: {} };
  } else if (route === '/wallet') {
    return { view: 'dashboard', params: { tab: 'payments' } };
  } else if (route === '/dashboard') {
    return { view: 'dashboard', params: { tab: 'overview' } };
  } else if (route === '/admin') {
    return { view: 'admin', params: {} };
  }
  return { view: 'home', params: {} };
}

const VIEW_ORDER: Record<string, number> = {
  home: 0,
  tournaments: 1,
  'tournament-detail': 2,
  'live-rooms': 3,
  leaderboard: 4,
  faq: 5,
  about: 6,
  page: 7,
  dashboard: 8,
  admin: 9
};

function ViewFallback() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-5 animate-pulse">
      <div className="h-7 w-48 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-4 w-72 max-w-full rounded-md bg-slate-200/70 dark:bg-slate-800/70" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
        <div className="h-40 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-40 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-40 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 hidden lg:block" />
      </div>
    </div>
  );
}

function MainApp() {
  const { user, isLoading } = useAuth();
  const initialRoute = resolveRouteFromLocation();
  const [currentView, setCurrentView] = useState<string>(initialRoute.view);
  const [viewParams, setViewParams] = useState<any>(initialRoute.params);
  const [navDirection, setNavDirection] = useState<'forward' | 'backward' | 'up'>('up');
  const [routeTick, setRouteTick] = useState(0);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'admin_login'>('login');

  const isStaticLegalPage =
    currentView === 'page' && STATIC_LEGAL_SLUGS.has(String(viewParams.slug || '').toLowerCase());

  // Keep site settings cached locally for footer/support on non-static pages
  useEffect(() => {
    if (isStaticLegalPage) return;

    let active = true;
    ensureFirestoreConnectionTested();

    const loadSettings = () => {
      apiRequest<{ settings: Record<string, string> }>('/settings/public')
        .then(res => {
          if (!active || !res?.settings) return;
          syncEntityGraphJsonLd({
            founderImageUrl: res.settings.founder_photo_url,
            siteLogoUrl: res.settings.site_logo,
            linkedinUrl: res.settings.founder_linkedin,
            githubUrl: res.settings.founder_github
          });
          try {
            localStorage.setItem('vlexa_site_settings', JSON.stringify(res.settings));
          } catch {}
        })
        .catch(() => {});
    };

    loadSettings();
    window.addEventListener('vlexa_settings_updated', loadSettings);
    return () => {
      active = false;
      window.removeEventListener('vlexa_settings_updated', loadSettings);
    };
  }, [isStaticLegalPage]);

  // Handle clean URL path routes (with backward-compatible hash fallback)
  useEffect(() => {
    const handleRoute = () => {
      const resolved = resolveRouteFromLocation();
      setNavDirection('up');
      setRouteTick((n) => n + 1);
      setCurrentView(resolved.view);
      setViewParams(resolved.params);
    };

    window.addEventListener('popstate', handleRoute);
    window.addEventListener('hashchange', handleRoute);
    return () => {
      window.removeEventListener('popstate', handleRoute);
      window.removeEventListener('hashchange', handleRoute);
    };
  }, []);

  useEffect(() => {
    applyPublicPageSeo(currentView, viewParams);
  }, [currentView, viewParams]);

  const navigate = (view: string, params: any = {}) => {
    const prevOrder = VIEW_ORDER[currentView] ?? 0;
    const nextOrder = VIEW_ORDER[view] ?? 0;
    const sameRoute =
      view === currentView &&
      String(params.id ?? '') === String(viewParams.id ?? '') &&
      String(params.slug ?? '') === String(viewParams.slug ?? '') &&
      String(params.tab ?? '') === String(viewParams.tab ?? '');

    if (!sameRoute) {
      if (nextOrder > prevOrder) setNavDirection('forward');
      else if (nextOrder < prevOrder) setNavDirection('backward');
      else setNavDirection('up');
      setRouteTick((n) => n + 1);
    }

    setCurrentView(view);
    setViewParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let nextPath = '/';
    if (view === 'about') nextPath = '/about';
    else if (view === 'tournaments') nextPath = '/tournaments';
    else if (view === 'live-rooms') nextPath = '/live-rooms';
    else if (view === 'leaderboard') nextPath = '/leaderboard';
    else if (view === 'faq') nextPath = '/faq';
    else if (view === 'tournament-detail' && params.id) nextPath = `/tournament/${params.id}`;
    else if (view === 'page' && params.slug) nextPath = `/page/${params.slug}`;
    else if (view === 'dashboard' && params.tab === 'payments') nextPath = '/wallet';
    else if (view === 'dashboard') nextPath = '/dashboard';
    else if (view === 'admin') nextPath = '/admin';

    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({}, '', nextPath);
    }
  };

  const openAuth = (mode: 'login' | 'register' | 'admin_login' = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const device = useDevice();
  const { t } = useLanguage();
  const isHomeActive = currentView === 'home';
  const isMatchActive =
    currentView === 'tournaments' ||
    currentView === 'tournament-detail' ||
    currentView === 'live-rooms';
  const isWalletActive = currentView === 'dashboard' && viewParams.tab === 'payments';
  const isProfileActive =
    (currentView === 'dashboard' && viewParams.tab !== 'payments') ||
    currentView === 'admin';

  const pageTransitionKey = `${currentView}:${viewParams.id ?? ''}:${viewParams.slug ?? ''}:${viewParams.tab ?? ''}`;
  const pageTransitionClass =
    navDirection === 'forward'
      ? 'page-transition-forward'
      : navDirection === 'backward'
        ? 'page-transition-backward'
        : 'page-transition-up';

  return (
    <div
      data-platform={device.platform}
      data-layout={device.layout}
      className={`min-h-[100dvh] bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans selection:bg-orange-500 selection:text-white transition-colors duration-200 ${
        device.isMobile ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]' : 'pb-0'
      }`}
    >
      {routeTick > 0 && (
        <div
          key={`progress-${routeTick}`}
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[2px] z-[80] bg-gradient-to-r from-orange-500 via-amber-400 to-orange-600 pointer-events-none route-progress-bar"
        />
      )}

      <Navbar
        currentView={currentView}
        onNavigate={navigate}
        onOpenAuth={openAuth}
        skipRemoteFetch={isStaticLegalPage}
      />

      <main className="flex-1 overflow-x-clip">
        <div key={pageTransitionKey} className={pageTransitionClass}>
          {currentView === 'page' ? (
            <PageView slug={viewParams.slug || 'about-us'} onNavigate={navigate} />
          ) : (
            <Suspense fallback={<ViewFallback />}>
              {currentView === 'home' && (
                <HomeView onNavigate={navigate} onOpenAuth={openAuth} />
              )}

              {currentView === 'tournaments' && (
                <TournamentsView onNavigate={navigate} onOpenAuth={openAuth} />
              )}

              {currentView === 'tournament-detail' && (
                <TournamentDetailView
                  tournamentId={viewParams.id || 1}
                  initialOpenPayment={Boolean(viewParams.openPayment)}
                  onNavigate={navigate}
                  onOpenAuth={openAuth}
                />
              )}

              {currentView === 'live-rooms' && (
                <LiveRoomsView onNavigate={navigate} onOpenAuth={openAuth} />
              )}

              {currentView === 'leaderboard' && (
                <LeaderboardView onNavigate={navigate} />
              )}

              {currentView === 'about' && (
                <AboutView onNavigate={navigate} />
              )}

              {currentView === 'faq' && (
                <FaqView onNavigate={navigate} />
              )}

              {currentView === 'dashboard' && (
                <DashboardView
                  initialTab={viewParams.tab || 'overview'}
                  onNavigate={navigate}
                />
              )}

              {currentView === 'admin' && (
                <AdminPanelView onNavigate={navigate} onOpenAuth={openAuth} />
              )}
            </Suspense>
          )}
        </div>
      </main>

      <Footer onNavigate={navigate} skipRemoteFetch={isStaticLegalPage} />

      {/* Mobile Bottom Navigation: Strictly 4 Straight Options (Home, Match, Wallet, Profile) */}
      <nav
        aria-label="Primary bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.45)] safe-bottom safe-x"
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 items-center h-16 px-2">
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer ${
              isHomeActive
                ? 'text-orange-600 dark:text-orange-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <span
              className={`absolute top-0 h-0.5 w-7 rounded-full bg-orange-600 dark:bg-orange-400 transition-transform duration-200 ${
                isHomeActive ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
            <Home className="w-5 h-5" strokeWidth={isHomeActive ? 2.4 : 2} />
            <span className="text-[11px] leading-tight">{t('nav.home', 'Home')}</span>
          </button>

          {/* 2. Match */}
          <button
            type="button"
            onClick={() => navigate('tournaments')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer ${
              isMatchActive
                ? 'text-orange-600 dark:text-orange-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <span
              className={`absolute top-0 h-0.5 w-7 rounded-full bg-orange-600 dark:bg-orange-400 transition-transform duration-200 ${
                isMatchActive ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
            <Trophy className="w-5 h-5" strokeWidth={isMatchActive ? 2.4 : 2} />
            <span className="text-[11px] leading-tight">{t('nav.match', 'Match')}</span>
          </button>

          {/* 3. Wallet */}
          <button
            type="button"
            onClick={() => {
              if (user) {
                navigate('dashboard', { tab: 'payments' });
              } else if (!isLoading) {
                openAuth('login');
              }
            }}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer ${
              isWalletActive
                ? 'text-orange-600 dark:text-orange-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <span
              className={`absolute top-0 h-0.5 w-7 rounded-full bg-orange-600 dark:bg-orange-400 transition-transform duration-200 ${
                isWalletActive ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
            <Wallet className="w-5 h-5" strokeWidth={isWalletActive ? 2.4 : 2} />
            <span className="text-[11px] leading-tight">{t('nav.wallet', 'Wallet')}</span>
          </button>

          {/* 4. Profile */}
          <button
            type="button"
            onClick={() => {
              if (user) {
                navigate('dashboard', { tab: 'overview' });
              } else if (!isLoading) {
                openAuth('login');
              }
            }}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer ${
              isProfileActive
                ? 'text-orange-600 dark:text-orange-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <span
              className={`absolute top-0 h-0.5 w-7 rounded-full bg-orange-600 dark:bg-orange-400 transition-transform duration-200 ${
                isProfileActive ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
            <User className="w-5 h-5" strokeWidth={isProfileActive ? 2.4 : 2} />
            <span className="text-[11px] leading-tight">
              {user || isLoading ? t('nav.profile', 'Profile') : t('nav.login', 'Login')}
            </span>
          </button>
        </div>
      </nav>

      {isAuthOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            initialMode={authMode}
            onNavigate={navigate}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <MainApp />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
