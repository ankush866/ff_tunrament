import React, { useState, useEffect } from 'react';
import { FileText, ArrowLeft, Clock, Share2, Check, AlertCircle } from 'lucide-react';
import { applyPublicPageSeo } from '../lib/seo.js';
import { getStaticPageBySlug } from '../lib/staticPages.js';
import { apiRequest } from '../lib/api.js';
import { useLanguage } from '../context/LanguageContext.js';

interface PageViewProps {
  slug: string;
  onNavigate: (view: string, params?: any) => void;
}

const PAGE_CACHE_PREFIX = 'vlexa_cms_page_';

function readCachedPage(slug: string): any | null {
  try {
    const raw = localStorage.getItem(`${PAGE_CACHE_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.content) return parsed;
  } catch {}
  return null;
}

function writeCachedPage(slug: string, page: any): void {
  try {
    if (page && typeof page === 'object') {
      localStorage.setItem(`${PAGE_CACHE_PREFIX}${slug}`, JSON.stringify(page));
    }
  } catch {}
}

function formatPolicyDate(dateInput?: string): string {
  if (!dateInput) return '21 Nov 2026, IST';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '21 Nov 2026, IST';
  return (
    d.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }) + ' IST'
  );
}

export const PageView: React.FC<PageViewProps> = ({ slug, onNavigate }) => {
  const { t } = useLanguage();
  const cleanSlug = String(slug || '').trim().toLowerCase();

  const resolveInitialPage = () => readCachedPage(cleanSlug) || getStaticPageBySlug(cleanSlug);

  const [page, setPage] = useState<any>(() => resolveInitialPage());
  const [loading, setLoading] = useState<boolean>(() => !resolveInitialPage());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = readCachedPage(cleanSlug);
    const localStatic = getStaticPageBySlug(cleanSlug);
    const immediate = cached || localStatic;

    if (immediate) {
      setPage(immediate);
      setLoading(false);
      applyPublicPageSeo('page', {
        slug: cleanSlug,
        metaTitle: immediate.meta_title || `${immediate.title} | Vlexa`,
        metaDescription: immediate.meta_description || undefined
      });
    } else {
      setLoading(true);
    }

    // Always perform a single one-time fetch (no real-time Listen channel) so
    // any policy edited & saved by the Admin in Firestore always takes precedence
    // and never gets overwritten by hardcoded defaults.
    const loadLatestPage = () => {
      apiRequest<{ page: any }>(`/cms/pages/${encodeURIComponent(cleanSlug)}`)
        .then((res) => {
          if (!active || !res?.page) return;
          setPage(res.page);
          writeCachedPage(cleanSlug, res.page);
          applyPublicPageSeo('page', {
            slug: cleanSlug,
            metaTitle: res.page.meta_title || (res.page.title ? `${res.page.title} | Vlexa` : undefined),
            metaDescription: res.page.meta_description || undefined
          });
        })
        .catch(() => {
          if (active && !immediate) setPage(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    loadLatestPage();

    const handlePagesUpdated = () => {
      const updatedCache = readCachedPage(cleanSlug);
      if (updatedCache && active) {
        setPage(updatedCache);
      }
      loadLatestPage();
    };
    window.addEventListener('vlexa_pages_updated', handlePagesUpdated);

    return () => {
      active = false;
      window.removeEventListener('vlexa_pages_updated', handlePagesUpdated);
    };
  }, [cleanSlug]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: page?.title || 'Vlexa', url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (!href.startsWith('/')) return;
    e.preventDefault();
    if (href === '/about') {
      onNavigate('about');
    } else if (href === '/tournaments') {
      onNavigate('tournaments');
    } else if (href === '/live-rooms') {
      onNavigate('live-rooms');
    } else if (href === '/leaderboard') {
      onNavigate('leaderboard');
    } else if (href === '/faq') {
      onNavigate('faq');
    } else if (href.startsWith('/page/')) {
      onNavigate('page', { slug: href.slice('/page/'.length).trim() });
    } else {
      onNavigate('home');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500 text-sm">
        {t('page.loading', 'Loading page...')}
      </div>
    );
  }

  if (!page) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {t('page.notFound', 'Page Not Found')}
        </h2>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="px-5 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          {t('page.backHome', 'Back Home')}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 pb-16">
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pb-3 border-b border-slate-200 dark:border-slate-800">
        <button type="button" onClick={() => onNavigate('home')} className="flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer">
          <ArrowLeft className="w-4 h-4" />
          <span>{t('nav.home', 'Home')} / {page.title}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copied ? t('page.copied', 'Copied') : t('page.share', 'Share')}</span>
        </button>
      </div>

      <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 shadow-sm">
        <header className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-orange-600 dark:text-orange-400 text-xs font-semibold">
            <FileText className="w-3.5 h-3.5" />
            <span>{t('page.officialPolicy', 'Official Policy')}</span>
          </div>
          <h1 className="font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
            {page.title}
          </h1>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {t('page.updated', 'Updated')}: {formatPolicyDate(page.updated_at)}
            </span>
          </div>
        </header>

        <div
          onClick={handleContentClick}
          className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed space-y-4 [&_h2]:text-xl [&_h2]:text-slate-900 dark:[&_h2]:text-white [&_h2]:font-bold [&_h2]:mt-5 [&_h3]:text-base [&_h3]:text-orange-600 dark:[&_h3]:text-orange-400 [&_h3]:font-bold [&_h3]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mt-1 [&_strong]:text-slate-900 dark:[&_strong]:text-white [&_a]:text-orange-600 dark:[&_a]:text-orange-400 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </article>
    </div>
  );
};
