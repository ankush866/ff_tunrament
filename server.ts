import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { initDatabase, db } from './src/server/db.js';
import { authenticateUser } from './src/server/auth.js';
import { apiRouter } from './src/server/routes.js';
import { applyServerSeoToHtml } from './src/server/seoHtml.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  // Optional legacy SQL init (app uses Firebase Auth + Cloud Firestore by default)
  try {
    if (db.isPostgres) {
      await initDatabase();
    }
  } catch (err) {
    console.warn('[SERVER] Continuing with Firebase persistence (SQL DB skipped):', (err as Error).message);
  }

  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const PORT = isProd && process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.set('trust proxy', 1);
  app.use(cors());

  // Dynamic Sitemap.xml Generator (public crawlable routes only on official Render domain, before auth middleware)
  app.get('/sitemap.xml', async (_req: Request, res: Response) => {
    const baseUrl = 'https://ff-tunrament-4.onrender.com';
    const defaultLastMod = '2026-11-21';
    const publicPaths = [
      { loc: '/', changefreq: 'daily', priority: '1.0' },
      { loc: '/tournaments', changefreq: 'hourly', priority: '0.9' },
      { loc: '/live-rooms', changefreq: 'hourly', priority: '0.9' },
      { loc: '/about', changefreq: 'monthly', priority: '0.8' },
      { loc: '/leaderboard', changefreq: 'daily', priority: '0.8' },
      { loc: '/faq', changefreq: 'weekly', priority: '0.7' },
      { loc: '/page/tournament-rules', changefreq: 'monthly', priority: '0.6' },
      { loc: '/page/privacy-policy', changefreq: 'monthly', priority: '0.5' },
      { loc: '/page/terms-and-conditions', changefreq: 'monthly', priority: '0.5' },
      { loc: '/page/refund-policy', changefreq: 'monthly', priority: '0.5' }
    ];

    const seen = new Set<string>(publicPaths.map(p => p.loc));
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    for (const item of publicPaths) {
      xml += `  <url>\n    <loc>${baseUrl}${item.loc}</loc>\n    <lastmod>${defaultLastMod}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>\n`;
    }

    try {
      if (db.isPostgres) {
        const pages = (await db.prepare('SELECT slug, updated_at FROM website_pages WHERE is_published = 1').all()) as { slug: string; updated_at: string }[];
        const tournaments = (await db.prepare('SELECT id, updated_at FROM tournaments WHERE is_published = 1').all()) as { id: number | string; updated_at: string }[];
        for (const p of pages) {
          const loc = `/page/${p.slug}`;
          if (!seen.has(loc)) {
            seen.add(loc);
            const lm = p.updated_at ? new Date(p.updated_at).toISOString().split('T')[0] : defaultLastMod;
            xml += `  <url>\n    <loc>${baseUrl}${loc}</loc>\n    <lastmod>${lm}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
          }
        }
        for (const t of tournaments) {
          const loc = `/tournament/${t.id}`;
          if (!seen.has(loc)) {
            seen.add(loc);
            const lm = t.updated_at ? new Date(t.updated_at).toISOString().split('T')[0] : defaultLastMod;
            xml += `  <url>\n    <loc>${baseUrl}${loc}</loc>\n    <lastmod>${lm}</lastmod>\n    <changefreq>hourly</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
          }
        }
      }
    } catch {
      // Serve core public sitemap URLs even if legacy SQL is unused
    }

    xml += `</urlset>\n`;
    res
      .status(200)
      .setHeader('Content-Type', 'application/xml; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600')
      .send(xml);
  });

  // Robots.txt (reads public/robots.txt directly so static file and server response always match)
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const publicRobotsPath = path.resolve(__dirname, 'public', 'robots.txt');
    const fallbackRobots = [
      'User-agent: Googlebot',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /dashboard',
      'Disallow: /wallet',
      'Disallow: /api',
      'Disallow: /login',
      '',
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /dashboard',
      'Disallow: /wallet',
      'Disallow: /api',
      'Disallow: /login',
      '',
      'Sitemap: https://ff-tunrament-4.onrender.com/sitemap.xml',
      ''
    ].join('\n');

    let robotsBody = fallbackRobots;
    try {
      if (fs.existsSync(publicRobotsPath)) {
        robotsBody = fs.readFileSync(publicRobotsPath, 'utf-8');
      }
    } catch {
      robotsBody = fallbackRobots;
    }

    res
      .status(200)
      .setHeader('Content-Type', 'text/plain; charset=utf-8')
      .setHeader('Cache-Control', 'public, max-age=3600')
      .send(robotsBody);
  });

  // Google Search Console Verification File (before auth middleware)
  app.get('/googlef3256bb9c85090e7.html', (_req: Request, res: Response) => {
    res
      .status(200)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .send('google-site-verification: googlef3256bb9c85090e7.html');
  });

  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Global Auth Token Extractor (for app/API routes)
  app.use(authenticateUser);

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      time: new Date().toISOString(),
      timezone: 'Asia/Kolkata',
      database: 'firebase-firestore',
      isPostgres: db.isPostgres
    });
  });

  // Mount API Router
  app.use('/api', apiRouter);

  const isHtmlRouteRequest = (req: Request): boolean => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return false;
    const p = req.path || '/';
    if (
      p.startsWith('/api') ||
      p.startsWith('/@') ||
      p.startsWith('/src/') ||
      p.startsWith('/node_modules/') ||
      p.startsWith('/assets/')
    ) {
      return false;
    }
    if (/\.[a-zA-Z0-9]{1,8}$/.test(p)) {
      return false;
    }
    return true;
  };

  if (!isProd) {
    // Development mode with Vite Middleware + route-aware crawler HTML injection
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT
      },
      appType: 'custom'
    });
    app.use(vite.middlewares);
    app.get('*', async (req: Request, res: Response, next) => {
      if (!isHtmlRouteRequest(req)) return next();
      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '');
        const seoHtml = applyServerSeoToHtml(transformed, req.path, reqHost);
        res
          .status(200)
          .setHeader('Content-Type', 'text/html; charset=utf-8')
          .setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
          .send(seoHtml);
      } catch (err) {
        next(err);
      }
    });
  } else {
    // Production mode (index: false so `/` also receives route-specific SEO & crawler HTML)
    const distDir = path.resolve(__dirname, 'dist');
    const distAssetsDir = path.resolve(distDir, 'assets');
    const distIndexPath = path.resolve(distDir, 'index.html');
    let cachedTemplate = '';
    let cachedTemplateMtime = -1;

    const getDistTemplate = (): string => {
      try {
        if (!fs.existsSync(distIndexPath)) return '';
        const stat = fs.statSync(distIndexPath);
        if (stat.mtimeMs !== cachedTemplateMtime || !cachedTemplate) {
          cachedTemplate = fs.readFileSync(distIndexPath, 'utf-8');
          cachedTemplateMtime = stat.mtimeMs;
        }
        return cachedTemplate;
      } catch {
        return cachedTemplate;
      }
    };

    // Serve Vite content-hashed assets with strict MIME types and immutable caching
    app.use(
      '/assets',
      express.static(distAssetsDir, {
        fallthrough: true,
        maxAge: '1y',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.css')) {
            res.setHeader('Content-Type', 'text/css; charset=utf-8');
          } else if (filePath.endsWith('.js') || filePath.endsWith('.mjs')) {
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          } else if (filePath.endsWith('.svg')) {
            res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
          } else if (filePath.endsWith('.woff2')) {
            res.setHeader('Content-Type', 'font/woff2');
          } else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
            res.setHeader('Content-Type', 'image/jpeg');
          } else if (filePath.endsWith('.png')) {
            res.setHeader('Content-Type', 'image/png');
          }
          res.setHeader('X-Content-Type-Options', 'nosniff');
        }
      })
    );

    // Never fall back missing /assets/* requests to index.html (prevents 200 text/html MIME errors)
    app.use('/assets', (_req: Request, res: Response) => {
      res
        .status(404)
        .setHeader('Cache-Control', 'no-store')
        .setHeader('Content-Type', 'text/plain; charset=utf-8')
        .send('Asset not found');
    });

    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (filePath.endsWith('.svg')) {
            res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
          } else if (filePath.endsWith('.xml')) {
            res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          }
          res.setHeader('X-Content-Type-Options', 'nosniff');
        }
      })
    );

    app.get('*', (req: Request, res: Response) => {
      if (!isHtmlRouteRequest(req)) {
        res
          .status(404)
          .setHeader('Cache-Control', 'no-store')
          .setHeader('Content-Type', 'text/plain; charset=utf-8')
          .send('Not found');
        return;
      }
      const template = getDistTemplate();
      if (!template) {
        res.status(404).send('Build output not found.');
        return;
      }
      const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '');
      const seoHtml = applyServerSeoToHtml(template, req.path, reqHost);
      res
        .status(200)
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
        .setHeader('Pragma', 'no-cache')
        .setHeader('Expires', '0')
        .send(seoHtml);
    });
  }

  // Global API error handler
  app.use((err: any, req: Request, res: Response, next: any) => {
    console.error('[API ERROR]:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message || 'Internal server error' });
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Vlexa Free Fire Tournament Server running on http://0.0.0.0:${PORT}`);
  });
}

process.on('unhandledRejection', (reason, promise) => {
  console.error('[SERVER SAFETY] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[SERVER SAFETY] Uncaught Exception:', err);
});

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
