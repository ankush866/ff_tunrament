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

function ViewFallback() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500 text-sm">
      Loading...
    </div>
  );
}

function MainApp() {
  const { user, isLoading } = useAuth();
  const initialRoute = resolveRouteFromLocation();
  const [currentView, setCurrentView] = useState<string>(initialRoute.view);
  const [viewParams, setViewParams] = useState<any>(initialRoute.params);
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

  const isHomeActive = currentView === 'home';
  const isMatchActive =
    currentView === 'tournaments' ||
    currentView === 'tournament-detail' ||
    currentView === 'live-rooms';
  const isWalletActive = currentView === 'dashboard' && viewParams.tab === 'payments';
  const isProfileActive =
    (currentView === 'dashboard' && viewParams.tab !== 'payments') ||
    currentView === 'admin';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans selection:bg-orange-500 selection:text-white pb-24 md:pb-0 transition-colors duration-200">
      <Navbar
        currentView={currentView}
        onNavigate={navigate}
        onOpenAuth={openAuth}
        skipRemoteFetch={isStaticLegalPage}
      />

      <main className="flex-1">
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
      </main>

      <Footer onNavigate={navigate} skipRemoteFetch={isStaticLegalPage} />

      {/* Mobile Bottom Navigation: Strictly 4 Simple Options (Home, Match, Wallet, Profile) */}
      <nav
        aria-label="Primary bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)]"
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 items-center h-16 px-2">
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors whitespace-nowrap ${
              isHomeActive
                ? 'text-orange-600 dark:text-orange-400 font-bold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={isHomeActive ? 2.4 : 2} />
            <span className="text-[11px] leading-tight">Home</span>
          </button>

          {/* 2. Match */}
          <button
            type="button"
            onClick={() => navigate('tournaments')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors whitespace-nowrap ${
              isMatchActive
                ? 'text-orange-600 dark:text-orange-400 font-bold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <Trophy className="w-5 h-5" strokeWidth={isMatchActive ? 2.4 : 2} />
            <span className="text-[11px] leading-tight">Match</span>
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
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors whitespace-nowrap ${
              isWalletActive
                ? 'text-orange-600 dark:text-orange-400 font-bold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <Wallet className="w-5 h-5" strokeWidth={isWalletActive ? 2.4 : 2} />
            <span className="text-[11px] leading-tight">Wallet</span>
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
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors whitespace-nowrap ${
              isProfileActive
                ? 'text-orange-600 dark:text-orange-400 font-bold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <User className="w-5 h-5" strokeWidth={isProfileActive ? 2.4 : 2} />
            <span className="text-[11px] leading-tight">{user || isLoading ? 'Profile' : 'Login'}</span>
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
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
