import React, { useState, useEffect, useRef } from 'react';
import {
  Trophy,
  Flame,
  Bell,
  User as UserIcon,
  Shield,
  LogOut,
  X,
  Wallet,
  Users,
  Settings,
  HelpCircle,
  Sun,
  Moon,
  Menu,
  Swords,
  FileText,
  Home,
  Radio,
  BarChart3,
  ChevronRight,
  Globe,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useTheme } from '../context/ThemeContext.js';
import { useLanguage, LANGUAGE_OPTIONS, AppLanguage } from '../context/LanguageContext.js';
import { apiRequest, formatISTDateTime } from '../lib/api.js';
import { DEFAULT_PLAYER_AVATAR, getSafeImageUrl } from '../lib/assets.js';
import { useDevice } from '../lib/device.js';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, params?: any) => void;
  onOpenAuth: (mode?: 'login' | 'register' | 'admin_login') => void;
  skipRemoteFetch?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenAuth,
  skipRemoteFetch = false
}) => {
  const { user, isLoading, logout, notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const device = useDevice();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const langMenuContainerRef = useRef<HTMLDivElement | null>(null);
  const [siteName, setSiteName] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem('vlexa_site_settings') || '{}');
      return cached?.site_name || 'Vlexa';
    } catch {
      return 'Vlexa';
    }
  });

  useEffect(() => {
    if (skipRemoteFetch) return;
    apiRequest<{ announcements: any[] }>('/announcements')
      .then(res => setAnnouncements(res.announcements || []))
      .catch(() => {});

    const loadSiteName = () => {
      apiRequest<{ settings: Record<string, string> }>('/settings/public')
        .then(res => {
          if (res.settings?.site_name) setSiteName(res.settings.site_name);
        })
        .catch(() => {});
    };

    loadSiteName();
    window.addEventListener('vlexa_settings_updated', loadSiteName);
    return () => window.removeEventListener('vlexa_settings_updated', loadSiteName);
  }, [skipRemoteFetch]);

  useEffect(() => {
    if (!showMobileMenu) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMobileMenu(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showMobileMenu]);

  useEffect(() => {
    if (!showLangMenu) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowLangMenu(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuContainerRef.current && !langMenuContainerRef.current.contains(e.target as Node)) {
        setShowLangMenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showLangMenu]);

  const activeLangOption = LANGUAGE_OPTIONS.find(o => o.code === language) || LANGUAGE_OPTIONS[0];
  const isStaff = user && ['super_admin', 'tournament_manager', 'payment_manager', 'content_manager', 'support_manager'].includes(user.role);

  const navLinks = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'tournaments', label: t('nav.match'), icon: Trophy },
    { id: 'live-rooms', label: t('nav.liveRoom'), icon: Radio },
    { id: 'leaderboard', label: t('nav.rankings'), icon: BarChart3 },
    { id: 'faq', label: t('nav.faq'), icon: HelpCircle },
    { id: 'about', label: t('nav.about'), icon: UserIcon }
  ];

  const policyLinks = [
    { slug: 'privacy-policy', label: t('drawer.privacyPolicy') },
    { slug: 'terms-and-conditions', label: t('drawer.termsConditions') },
    { slug: 'refund-policy', label: t('drawer.refundPolicy') },
    { slug: 'tournament-rules', label: t('drawer.tournamentRules') }
  ];

  const handleSelectLanguage = (lang: AppLanguage) => {
    setLanguage(lang);
    setShowLangMenu(false);
  };

  const navigateFromDrawer = (view: string, params?: any) => {
    setShowMobileMenu(false);
    setShowLangMenu(false);
    onNavigate(view, params);
  };

  return (
    <>
      <header
        data-platform={device.platform}
        data-layout={device.layout}
        className="sticky top-0 z-50 bg-white dark:bg-slate-950 lg:bg-white/95 lg:dark:bg-slate-950/95 lg:backdrop-blur-md border-b border-slate-200 dark:border-slate-800 safe-top safe-x transition-colors"
      >
        {/* Compact Urgent Banner */}
        {announcements.length > 0 && announcements[0].is_banner_visible === 1 && (
          <div className={`px-3 py-1 text-xs text-center font-medium flex items-center justify-center gap-2 ${
            announcements[0].banner_type === 'urgent'
              ? 'bg-orange-600 text-white font-semibold'
              : 'bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 border-b border-orange-200 dark:border-orange-500/20'
          }`}>
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{announcements[0].title}</span>
          </div>
        )}

        {/* Main Top Row */}
        <div
          ref={langMenuContainerRef}
          className="relative max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-6 xl:px-8 h-12 sm:h-14 lg:h-16 flex items-center justify-between gap-2 sm:gap-3 lg:gap-4"
        >
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-1.5 sm:gap-2 cursor-pointer select-none whitespace-nowrap shrink-0 text-left min-w-0"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-sm shrink-0">
              <Flame className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
            </div>
            <span className="font-bold text-sm sm:text-base lg:text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate max-w-[92px] sm:max-w-none">
              {siteName}
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Primary Nav Links (>= 1024px) */}
          {device.isDesktop && (
            <nav
              aria-label="Primary navigation"
              className="flex items-center justify-center gap-0.5 xl:gap-1.5 flex-1 min-w-0 overflow-x-auto no-scrollbar"
            >
              {navLinks.map(link => {
                const isActive =
                  currentView === link.id ||
                  (link.id === 'tournaments' && currentView === 'tournament-detail');
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className={`relative px-2.5 xl:px-3.5 py-2 text-sm font-medium rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] after:content-[''] after:absolute after:left-2.5 after:right-2.5 xl:after:left-3.5 xl:after:right-3.5 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-orange-600 dark:after:bg-orange-400 after:origin-center after:transition-transform after:duration-200 ${
                      isActive
                        ? 'text-orange-600 dark:text-orange-400 font-semibold after:scale-x-100'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 after:scale-x-0 hover:after:scale-x-50'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Zone 3: Theme, Admin, Alerts, Profile/Login, Menu Trigger */}
          <div className="flex items-center flex-nowrap gap-1 sm:gap-1.5 lg:gap-2 shrink-0">
            {/* 1-Click Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Light Mode' : 'Dark Mode'}
              className="h-8.5 w-8.5 sm:h-9 sm:w-auto sm:px-2.5 lg:h-10 lg:px-3 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 text-xs font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="hidden xl:inline">{t('nav.light')}</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-700 shrink-0" />
                  <span className="hidden xl:inline">{t('nav.dark')}</span>
                </>
              )}
            </button>

            {/* 1-Click Language Switcher */}
            <button
              type="button"
              onClick={() => {
                setShowLangMenu(!showLangMenu);
                setShowNotifications(false);
                setShowMobileMenu(false);
              }}
              aria-label={t('nav.language')}
              aria-expanded={showLangMenu}
              aria-haspopup="menu"
              title={t('nav.language')}
              className={`h-8.5 w-8.5 sm:h-9 sm:w-auto sm:px-2 lg:h-10 lg:px-2.5 rounded-xl border flex items-center justify-center gap-1 text-xs font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                showLangMenu
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline text-[11px] font-bold">{activeLangOption.shortLabel}</span>
            </button>

            {/* Admin Panel Direct Button (if staff) */}
            {isStaff && (
              <button
                type="button"
                onClick={() => {
                  setShowLangMenu(false);
                  onNavigate('admin');
                }}
                aria-label={t('drawer.adminPanel')}
                title={t('drawer.adminPanel')}
                className={`h-8.5 w-8.5 sm:h-9 sm:w-auto sm:px-2.5 lg:h-10 lg:px-3 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  currentView === 'admin'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 hover:bg-amber-500/25'
                }`}
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span className="hidden xl:inline">{t('nav.admin')}</span>
              </button>
            )}

            {/* Notifications Trigger */}
            {user && (
              <button
                type="button"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowLangMenu(false);
                  setShowMobileMenu(false);
                }}
                aria-label={t('nav.notifications')}
                aria-expanded={showNotifications}
                title={t('nav.notifications')}
                className={`h-8.5 w-8.5 sm:h-9 sm:w-auto sm:px-2.5 lg:h-10 lg:px-3 rounded-xl border flex items-center justify-center gap-1.5 relative transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  unreadCount > 0
                    ? 'bg-orange-500/15 border-orange-500/40 text-orange-600 dark:text-orange-400'
                    : 'bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Bell className="w-4 h-4 shrink-0" />
                <span className="hidden xl:inline text-xs font-semibold">{t('nav.alerts')}</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 sm:static px-1 min-w-[16px] h-4 bg-orange-600 text-[10px] font-bold text-white rounded-full flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* User Profile Badge (opens Profile directly) or Login CTA */}
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setShowNotifications(false);
                  setShowLangMenu(false);
                  setShowMobileMenu(false);
                  onNavigate('dashboard', { tab: 'overview' });
                }}
                aria-label={t('nav.openProfile')}
                title={t('nav.openProfile')}
                className="h-8.5 sm:h-9 lg:h-10 flex items-center gap-1.5 px-1 sm:px-1.5 lg:px-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <img
                  src={getSafeImageUrl(user.avatar_url, DEFAULT_PLAYER_AVATAR)}
                  alt={user.username}
                  referrerPolicy="no-referrer"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_PLAYER_AVATAR; }}
                  className="w-6 h-6 lg:w-7 lg:h-7 rounded-lg object-cover border border-orange-500/40 shrink-0"
                />
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 hidden xl:inline max-w-[90px] truncate">
                  {user.free_fire_ign || user.username}
                </span>
              </button>
            ) : isLoading ? (
              <div
                aria-hidden="true"
                className="h-8.5 sm:h-9 lg:h-10 w-14 sm:w-16 lg:w-20 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 animate-pulse shrink-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setShowLangMenu(false);
                  onOpenAuth('login');
                }}
                className="h-8.5 sm:h-9 lg:h-10 px-2 sm:px-3 lg:px-4 text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-sm transition-all duration-150 active:scale-95 flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{t('nav.login')}</span>
              </button>
            )}

            {/* Clear Hamburger Menu Trigger (All Devices) */}
            <button
              type="button"
              onClick={() => {
                setShowMobileMenu(!showMobileMenu);
                setShowNotifications(false);
                setShowLangMenu(false);
              }}
              aria-expanded={showMobileMenu}
              aria-label={t('drawer.arenaMenu')}
              title={t('nav.menu')}
              className={`h-8.5 sm:h-9 lg:h-10 px-2 sm:px-2.5 rounded-xl border flex items-center justify-center gap-1.5 shrink-0 transition-colors whitespace-nowrap cursor-pointer ${
                showMobileMenu
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {showMobileMenu ? <X className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />}
              <span className="hidden xl:inline text-xs font-semibold">{t('nav.menu')}</span>
            </button>
          </div>

          {/* Language Switcher Dropdown anchored to header container */}
          {showLangMenu && (
            <div
              role="menu"
              aria-label={t('nav.language')}
              className="absolute right-2.5 top-full mt-2 lg:right-6 xl:right-8 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-1.5 z-50"
            >
              <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                <Globe className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>{t('nav.language')}</span>
              </div>
              {LANGUAGE_OPTIONS.map(option => {
                const isSelected = language === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectLanguage(option.code)}
                    className={`w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {option.shortLabel}
                      </span>
                      <span>{option.nativeLabel}</span>
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Notifications Dropdown anchored to header container so it never clips off-screen */}
          {user && showNotifications && (
            <div className="absolute left-2.5 right-2.5 top-full mt-2 lg:left-auto lg:right-6 xl:right-8 lg:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-orange-500" />
                  {t('nav.notifications')}
                </span>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs text-orange-600 dark:text-orange-400 font-semibold hover:underline cursor-pointer"
                    >
                      {t('nav.markAllRead')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    aria-label="Close notifications"
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="max-h-[60dvh] overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] divide-y divide-slate-100 dark:divide-slate-800/70 mt-2 space-y-1">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-500">
                    {t('nav.noNotifications')}
                  </div>
                ) : (
                  notifications.map(item => (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (!item.is_read) markNotificationRead(item.id);
                      }}
                      className={`p-2.5 rounded-xl text-xs cursor-pointer transition-colors ${
                        item.is_read
                          ? 'opacity-75 hover:opacity-100'
                          : 'bg-orange-50 dark:bg-orange-500/10 border border-orange-500/20'
                      }`}
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</div>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{item.message}</div>
                      <div className="text-[10px] text-slate-500 mt-1">{formatISTDateTime(item.created_at)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Always-Visible Straight Nav Row for iPhone, Android & Tablet (< 1024px) */}
        {!device.isDesktop && (
          <nav
            aria-label="Primary navigation"
            className="border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-950 overflow-x-auto no-scrollbar"
          >
            <div className="max-w-7xl mx-auto px-1.5 sm:px-4 flex items-center justify-between sm:justify-center gap-0.5 sm:gap-1.5 min-w-full w-max sm:w-auto sm:min-w-0">
              {navLinks.map(link => {
                const isActive =
                  currentView === link.id ||
                  (link.id === 'tournaments' && currentView === 'tournament-detail');
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => {
                      setShowNotifications(false);
                      setShowLangMenu(false);
                      onNavigate(link.id);
                    }}
                    className={`relative min-h-[38px] sm:min-h-[42px] px-2 sm:px-3 text-[11px] sm:text-[13px] font-medium flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] transition-colors after:content-[''] after:absolute after:left-1.5 after:right-1.5 sm:after:left-2.5 sm:after:right-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-orange-600 dark:after:bg-orange-400 after:origin-center after:transition-transform after:duration-200 ${
                      isActive
                        ? 'text-orange-600 dark:text-orange-400 font-semibold after:scale-x-100'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white after:scale-x-0'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* CLASSIC SLIDE-OVER MENU DRAWER */}
      <div
        className={`fixed inset-0 z-[70] transition-opacity duration-300 ${
          showMobileMenu ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!showMobileMenu}
      >
        {/* Backdrop */}
        <div
          onClick={() => setShowMobileMenu(false)}
          className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
        />

        {/* Right Slide-Over Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          className={`absolute top-0 right-0 h-[100dvh] w-[86vw] max-w-[360px] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transform transition-transform duration-300 ease-out safe-x ${
            showMobileMenu ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Classic Drawer Header */}
          <div className="shrink-0 px-5 pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-sm shrink-0">
                <Flame className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white truncate">
                  {siteName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('drawer.arenaMenu')}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowMobileMenu(false)}
              aria-label="Close Menu"
              className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Drawer Body */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-4 space-y-5">
            {/* Player Banner / Guest Welcome */}
            {user ? (
              <button
                type="button"
                onClick={() => navigateFromDrawer('dashboard', { tab: 'overview' })}
                className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent border border-orange-500/25 flex items-center justify-between gap-3 text-left hover:border-orange-500/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={getSafeImageUrl(user.avatar_url, DEFAULT_PLAYER_AVATAR)}
                    alt={user.username}
                    referrerPolicy="no-referrer"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_PLAYER_AVATAR; }}
                    className="w-11 h-11 rounded-xl object-cover border-2 border-orange-500/50 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-sm tracking-tight text-slate-900 dark:text-white truncate">
                      {user.free_fire_ign || user.full_name || user.username}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      @{user.username} · {t('nav.openProfile')}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-orange-500 shrink-0" />
              </button>
            ) : (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {t('drawer.joinPrompt')}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMenu(false);
                    onOpenAuth('login');
                  }}
                  className="w-full py-2.5 px-4 text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>{t('drawer.loginRegister')}</span>
                </button>
              </div>
            )}

            {/* Theme Quick Switch */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {isDark ? <Moon className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-orange-500" />}
                  <span>{t('drawer.appearance')}: {isDark ? t('drawer.darkMode') : t('drawer.lightMode')}</span>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  {t('drawer.switch')}
                </button>
              </div>

              {/* Language Quick Switch */}
              <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Globe className="w-4 h-4 text-orange-500 shrink-0" />
                  <span>{t('nav.language')}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {LANGUAGE_OPTIONS.map(option => {
                    const isSelected = language === option.code;
                    return (
                      <button
                        key={option.code}
                        type="button"
                        onClick={() => handleSelectLanguage(option.code)}
                        aria-pressed={isSelected}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-orange-400'
                        }`}
                      >
                        {option.nativeLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section 1: Arena Navigation */}
            <div className="space-y-1.5">
              <div className="px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('drawer.arenaNav')}
              </div>
              <div className="flex flex-col space-y-1">
                {navLinks.map(link => {
                  const Icon = link.icon;
                  const isActive =
                    currentView === link.id ||
                    (link.id === 'tournaments' && currentView === 'tournament-detail');
                  return (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => navigateFromDrawer(link.id)}
                      className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-orange-600 text-white font-semibold shadow-sm'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-orange-500'}`} />
                        <span className="truncate">{link.label}</span>
                      </span>
                      <ChevronRight className={`w-4 h-4 shrink-0 ${isActive ? 'text-white/90' : 'text-slate-400'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Player Account */}
            {user && (
              <div className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t('drawer.playerAccount')}
                </div>
                <div className="flex flex-col space-y-1">
                  {[
                    { tab: 'overview', label: t('nav.profile'), icon: UserIcon, color: 'text-orange-500' },
                    { tab: 'payments', label: t('nav.wallet'), icon: Wallet, color: 'text-emerald-500' },
                    { tab: 'tournaments', label: t('drawer.joinedMatches'), icon: Trophy, color: 'text-amber-500' },
                    { tab: 'matches', label: t('drawer.matchHistory'), icon: Swords, color: 'text-red-500' },
                    { tab: 'teams', label: t('drawer.myTeams'), icon: Users, color: 'text-cyan-500' },
                    { tab: 'notifications', label: t('nav.notifications'), icon: Bell, color: 'text-orange-500', badge: unreadCount },
                    { tab: 'support', label: t('drawer.support'), icon: HelpCircle, color: 'text-purple-500' },
                    { tab: 'settings', label: t('drawer.settings'), icon: Settings, color: 'text-slate-500' }
                  ].map(item => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.tab}
                        type="button"
                        onClick={() => navigateFromDrawer('dashboard', { tab: item.tab })}
                        className="w-full min-h-[42px] px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl flex items-center justify-between gap-2 transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {item.badge !== undefined && item.badge > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-600 text-white tabular-nums shrink-0">
                              {item.badge}
                            </span>
                          )}
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Section 3: Info & Policies */}
            <div className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('drawer.policiesFounder')}
              </div>
              <div className="flex flex-col space-y-1">
                <button
                  type="button"
                  onClick={() => navigateFromDrawer('about')}
                  className="w-full min-h-[42px] px-3.5 py-2.5 text-sm font-medium text-orange-600 dark:text-orange-400 bg-orange-500/10 hover:bg-orange-500/15 rounded-xl flex items-center justify-between whitespace-nowrap cursor-pointer transition-all duration-150 active:scale-[0.98]"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <UserIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t('drawer.aboutFounder')}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
                {policyLinks.map(pol => (
                  <button
                    key={pol.slug}
                    type="button"
                    onClick={() => navigateFromDrawer('page', { slug: pol.slug })}
                    className="w-full min-h-[42px] px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl flex items-center justify-between whitespace-nowrap cursor-pointer transition-all duration-150 active:scale-[0.98]"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="truncate">{pol.label}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Classic Pinned Drawer Footer */}
          <div className="shrink-0 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 space-y-2">
            {isStaff ? (
              <button
                type="button"
                onClick={() => navigateFromDrawer('admin')}
                className="w-full text-left px-3.5 py-2.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 rounded-xl font-bold flex items-center justify-between cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>{t('drawer.adminPanel')}</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setShowMobileMenu(false); onOpenAuth('admin_login'); }}
                className="w-full text-left px-3.5 py-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 rounded-xl font-semibold flex items-center justify-between cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('drawer.adminLogin')}</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}

            {user && (
              <button
                type="button"
                onClick={() => { setShowMobileMenu(false); logout(); }}
                className="w-full py-2.5 px-4 text-xs font-bold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-600 hover:text-white border border-red-500/25 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('nav.logout')}</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
};

