const SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://ff-tunrament-4.onrender.com').replace(/\/+$/, '');
const ALLOWED_SEO_HOSTS = new Set([
  'ff-tunrament-4.onrender.com',
  'vlexa.free.nf',
  'www.vlexa.free.nf'
]);
const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const FOUNDER_ID = `${SITE_URL}/about#founder`;
const OG_IMAGE_PATH = '/assets/aistudio/image_8cbc7d96_5150df76.jpg';
const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;
const OG_IMAGE_WIDTH = '1200';
const OG_IMAGE_HEIGHT = '630';
const OG_IMAGE_TYPE = 'image/jpeg';
const OG_LOCALE = 'en_IN';

function resolveSafeSiteOrigin(requestHost?: string): string {
  if (process.env.PUBLIC_SITE_URL) return SITE_URL;
  if (!requestHost) return SITE_URL;
  const normalizedHost = requestHost.split(',')[0].trim().split(':')[0].toLowerCase();
  if (ALLOWED_SEO_HOSTS.has(normalizedHost)) {
    return `https://${normalizedHost}`;
  }
  return SITE_URL;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface RouteSeoSpec {
  isPrivate: boolean;
  canonicalPath: string;
  title: string;
  description: string;
  ogType: 'website' | 'profile';
  extraJsonLd?: Record<string, unknown>;
  crawlerBodyHtml: string;
}

const PUBLIC_NAV_HTML = `
  <nav aria-label="Primary navigation">
    <a href="/">Home</a> |
    <a href="/tournaments">Tournaments</a> |
    <a href="/live-rooms">Live Rooms</a> |
    <a href="/leaderboard">Leaderboard</a> |
    <a href="/faq">FAQ</a> |
    <a href="/about">About the Founder</a>
  </nav>
`.trim();

const PUBLIC_FOOTER_HTML = `
  <footer>
    <p>© 2026 Vlexa. All rights reserved. Founded &amp; Developed by <a href="/about">Ankush Sharma</a>.</p>
    <p>
      <a href="/about">About the Founder</a> |
      <a href="/page/tournament-rules">Tournament Rules</a> |
      <a href="/page/privacy-policy">Privacy Policy</a> |
      <a href="/page/terms-and-conditions">Terms &amp; Conditions</a> |
      <a href="/page/refund-policy">Refund Policy</a>
    </p>
  </footer>
`.trim();

const PAGE_DESCRIPTIONS: Record<string, { title: string; h1: string; description: string; body: string }> = {
  'about-us': {
    title: 'About Vlexa – Free Fire Tournament Platform',
    h1: 'About Vlexa',
    description: 'Learn about Vlexa, an independently developed Free Fire Tournament Management Platform.',
    body: `
      <h2>Welcome to Vlexa</h2>
      <p>Vlexa is an independently developed Free Fire Tournament Management Platform founded and developed by <a href="/about">Ankush Sharma</a>.</p>
      <p>Our goal is to provide mobile esports players with an organized, transparent arena for competitive Solo, Duo, and Squad matches with clear IST schedules, verified slot tracking, and fair play enforcement.</p>
    `.trim()
  },
  'contact-us': {
    title: 'Contact Support | Vlexa',
    h1: 'Contact Support',
    description: 'Reach Vlexa tournament support via help tickets or official helpline channels.',
    body: `
      <h2>Contact Vlexa Support</h2>
      <p>Reach Vlexa support via Support Tickets inside your player account or our WhatsApp helpline listed in your Profile footer.</p>
      <p>Developer &amp; founder details are available on <a href="/about">About the Founder</a>.</p>
    `.trim()
  },
  'privacy-policy': {
    title: 'Privacy Policy | Vlexa',
    h1: 'Privacy Policy',
    description: 'Read how Vlexa handles tournament registration data and player privacy.',
    body: `
      <h2>Player Privacy &amp; Data Protection</h2>
      <p>At Vlexa, we respect player privacy and only collect the information strictly needed to operate competitive Free Fire tournaments, verify match entries, and distribute prizes.</p>
      <h3>Information We Collect</h3>
      <ul>
        <li>Google Sign-In account identity (name, email address, and profile avatar).</li>
        <li>Player profile fields (username, Free Fire UID, In-Game Name, and WhatsApp contact number).</li>
        <li>UPI transaction references (UTR) and payment screenshots uploaded for tournament entry verification.</li>
      </ul>
      <h3>How We Use Your Data</h3>
      <p>Account information and verification records are protected under database security rules and used strictly to assign match slots, verify entry fees, unlock Room ID credentials, and coordinate prize payouts.</p>
      <p>Vlexa does not sell or trade player personal data to third-party advertisers. See also our <a href="/page/terms-and-conditions">Terms &amp; Conditions</a> and <a href="/page/refund-policy">Refund Policy</a>.</p>
    `.trim()
  },
  'terms-and-conditions': {
    title: 'Terms & Conditions | Vlexa',
    h1: 'Terms &amp; Conditions',
    description: 'Review official platform terms and conditions for participating on Vlexa.',
    body: `
      <h2>Platform Terms &amp; Tournament Eligibility</h2>
      <p>By participating in tournaments on Vlexa, you agree to comply with platform rules, fair play standards, and entry verification procedures.</p>
      <h3>Registration &amp; Verification</h3>
      <ul>
        <li>Players must register with an accurate Free Fire UID, In-Game Name (IGN), and valid WhatsApp number.</li>
        <li>Tournament slots are confirmed only after completing submission and receiving Admin verification of your UPI payment.</li>
        <li>Unpaid or incomplete registration attempts do not reserve a room slot and may be cancelled prior to approval.</li>
      </ul>
      <h3>Room Conduct &amp; Fair Play</h3>
      <p>All Vlexa matches are strictly mobile-only (Android / iOS). PC emulators, scripts, hacks, teaming, and sharing Room IDs with non-participants lead to immediate disqualification. Review our <a href="/page/refund-policy">Refund Policy</a> and <a href="/page/tournament-rules">Tournament Rules</a>.</p>
    `.trim()
  },
  'refund-policy': {
    title: 'Refund Policy | Vlexa',
    h1: 'Refund Policy',
    description: 'Understand match cancellation and entry fee refund guidelines on Vlexa.',
    body: `
      <h2>Match Cancellation &amp; Refunds</h2>
      <p>Full refunds are issued within 24 hours if a scheduled match is cancelled by Vlexa organizers due to technical issues or insufficient lobby capacity.</p>
      <p>Unapproved or cancelled registration attempts before Admin approval do not consume a verified slot. Disqualification due to rule violations or failure to join before room closing time is non-refundable.</p>
    `.trim()
  },
  'tournament-rules': {
    title: 'Tournament Rules & Fair Play | Vlexa',
    h1: 'Tournament Rules &amp; Fair Play',
    description: 'Read official Free Fire mobile tournament rules and fair play policies on Vlexa.',
    body: `
      <h2>Official Free Fire Battle Royale Rules</h2>
      <p>Official Free Fire Battle Royale scoring rules on Vlexa: 1st Place (Booyah) 12 pts, 2nd Place 9 pts, 3rd Place 8 pts, plus 1 pt per elimination.</p>
      <p>Mobile-only lobbies (Android / iOS). No PC emulators, scripts, GFX tools, or teaming allowed.</p>
    `.trim()
  },
  'fair-play-policy': {
    title: 'Fair Play & Anti-Cheat Policy | Vlexa',
    h1: 'Fair Play &amp; Anti-Cheat Policy',
    description: 'Review Vlexa fair play standards and zero-tolerance anti-cheat guidelines for Free Fire.',
    body: `
      <h2>Fair Play &amp; Anti-Cheat Standards</h2>
      <p>Vlexa enforces a strict zero-tolerance policy against aimbots, wallhacks, teaming, and unauthorized third-party tools or PC emulators.</p>
    `.trim()
  }
};

function getRouteSeoSpec(rawPath: string): RouteSeoSpec {
  const cleanPath = (rawPath.split('?')[0] || '/').replace(/\/+$/, '') || '/';

  if (
    cleanPath === '/admin' ||
    cleanPath.startsWith('/admin/') ||
    cleanPath === '/dashboard' ||
    cleanPath.startsWith('/dashboard/') ||
    cleanPath === '/wallet' ||
    cleanPath.startsWith('/wallet/') ||
    cleanPath === '/login'
  ) {
    return {
      isPrivate: true,
      canonicalPath: cleanPath,
      title: cleanPath.startsWith('/admin') ? 'Admin Panel | Vlexa' : 'Player Account | Vlexa',
      description: 'Vlexa player account portal.',
      ogType: 'website',
      crawlerBodyHtml: ''
    };
  }

  if (cleanPath === '/about') {
    const title = 'About Ankush Sharma – Founder & Developer of Vlexa';
    const description =
      'Ankush Sharma is a Self-taught Aspiring Full-Stack Developer and Founder & Developer of Vlexa, an independently developed Free Fire Tournament Management Platform.';
    return {
      isPrivate: false,
      canonicalPath: '/about',
      title,
      description,
      ogType: 'profile',
      extraJsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/about#profilepage`,
        url: `${SITE_URL}/about`,
        name: title,
        description,
        isPartOf: {
          '@id': WEBSITE_ID
        },
        mainEntity: {
          '@id': FOUNDER_ID
        }
      },
      crawlerBodyHtml: `
        <header>${PUBLIC_NAV_HTML}</header>
        <main>
          <section aria-labelledby="about-founder-heading">
            <p>About the Founder</p>
            <h1 id="about-founder-heading">Ankush Sharma</h1>
            <p>Founder &amp; Developer of Vlexa · Self-taught Aspiring Full-Stack Developer</p>
            <p><strong>Ankush Sharma</strong> is a <strong>Self-taught Aspiring Full-Stack Developer</strong> and the <strong>Founder &amp; Developer of Vlexa</strong>.</p>
            <p>Vlexa is an independently developed Free Fire Tournament Management Platform created to give mobile esports players a structured, transparent arena for competitive Solo, Duo, and Squad matches, live room scheduling, slot tracking, and match results.</p>
            <h2>Official Profiles</h2>
            <ul>
              <li><a href="https://www.linkedin.com/in/ankush-sharma-4a9911414/" rel="noopener noreferrer">LinkedIn – Ankush Sharma</a></li>
              <li><a href="https://github.com/ankush866" rel="noopener noreferrer">GitHub – @ankush866</a></li>
              <li><a href="${SITE_URL}/">Vlexa – Official Platform</a></li>
            </ul>
          </section>
          <section>
            <h2>Full-Stack Development</h2>
            <p>Independently architected and maintained web application for competitive Free Fire tournaments.</p>
            <h2>Tournament Management</h2>
            <p>Organized Solo, Duo &amp; Squad brackets with clear rules, IST schedules, and match standings.</p>
            <h2>Player-First Fair Play</h2>
            <p>Built for transparent verification, controlled room access, and clean mobile responsiveness.</p>
          </section>
        </main>
        ${PUBLIC_FOOTER_HTML}
      `.trim()
    };
  }

  if (cleanPath === '/tournaments') {
    return {
      isPrivate: false,
      canonicalPath: '/tournaments',
      title: 'Free Fire Tournaments & Matches | Vlexa',
      description:
        'Browse Solo, Duo, Squad & Clash Squad Free Fire tournaments on Vlexa. Check entry fees, prize pools, match schedules, and available slots.',
      ogType: 'website',
      crawlerBodyHtml: `
        <header>${PUBLIC_NAV_HTML}</header>
        <main>
          <h1>Matches &amp; Tournaments</h1>
          <p>Browse Solo, Duo, Squad, and Clash Squad Free Fire tournaments hosted on Vlexa. Reserve slots and review room schedules.</p>
        </main>
        ${PUBLIC_FOOTER_HTML}
      `.trim()
    };
  }

  if (cleanPath === '/live-rooms') {
    return {
      isPrivate: false,
      canonicalPath: '/live-rooms',
      title: 'Live Free Fire Custom Rooms & Schedules | Vlexa',
      description:
        'Track upcoming and live Free Fire tournament room opening times and IST match countdowns on Vlexa.',
      ogType: 'website',
      crawlerBodyHtml: `
        <header>${PUBLIC_NAV_HTML}</header>
        <main>
          <h1>Live Match Rooms</h1>
          <p>Track scheduled Free Fire custom room opening times and IST match start countdowns on Vlexa.</p>
        </main>
        ${PUBLIC_FOOTER_HTML}
      `.trim()
    };
  }

  if (cleanPath === '/leaderboard') {
    return {
      isPrivate: false,
      canonicalPath: '/leaderboard',
      title: 'Player Rankings & Tournament Leaderboard | Vlexa',
      description:
        'View verified Free Fire tournament winners, kill leaders, and top-ranked players across matches on Vlexa.',
      ogType: 'website',
      crawlerBodyHtml: `
        <header>${PUBLIC_NAV_HTML}</header>
        <main>
          <h1>Player Rankings</h1>
          <p>Top Free Fire players on Vlexa ranked by tournament points, wins, kills, and cash prizes.</p>
        </main>
        ${PUBLIC_FOOTER_HTML}
      `.trim()
    };
  }

  if (cleanPath === '/faq') {
    return {
      isPrivate: false,
      canonicalPath: '/faq',
      title: 'Frequently Asked Questions & Rules | Vlexa',
      description:
        'Find answers about joining Free Fire tournaments, room credentials, payment verification, and fair play guidelines on Vlexa.',
      ogType: 'website',
      crawlerBodyHtml: `
        <header>${PUBLIC_NAV_HTML}</header>
        <main>
          <h1>Frequently Asked Questions</h1>
          <p>Find answers about joining Free Fire tournaments, room credentials, UPI verification, and fair play rules on Vlexa.</p>
        </main>
        ${PUBLIC_FOOTER_HTML}
      `.trim()
    };
  }

  if (cleanPath.startsWith('/page/')) {
    const rawSlug = cleanPath.replace('/page/', '').trim() || 'privacy-policy';
    const safeSlug = encodeURIComponent(rawSlug);
    const info = PAGE_DESCRIPTIONS[rawSlug];
    const title = info ? info.title : `${escapeHtml(rawSlug.replace(/-/g, ' '))} | Vlexa`;
    const description = info
      ? info.description
      : 'Vlexa is an independently developed Free Fire Tournament Management Platform founded and developed by Ankush Sharma.';
    const h1 = info ? info.h1 : escapeHtml(rawSlug.replace(/-/g, ' '));
    const body = info ? info.body : `<p>${escapeHtml(description)}</p>`;
    return {
      isPrivate: false,
      canonicalPath: `/page/${safeSlug}`,
      title,
      description,
      ogType: 'website',
      crawlerBodyHtml: `
        <header>${PUBLIC_NAV_HTML}</header>
        <main>
          <article>
            <h1>${h1}</h1>
            ${body}
          </article>
        </main>
        ${PUBLIC_FOOTER_HTML}
      `.trim()
    };
  }

  if (cleanPath.startsWith('/tournament/')) {
    const rawId = cleanPath.replace('/tournament/', '').trim();
    const safeId = encodeURIComponent(rawId);
    const title = `Free Fire Tournament #${escapeHtml(rawId)} | Vlexa`;
    const description =
      'View match rules, prize pool, entry fee, IST schedule, and slot availability for this Free Fire tournament on Vlexa.';
    return {
      isPrivate: false,
      canonicalPath: `/tournament/${safeId}`,
      title,
      description,
      ogType: 'website',
      crawlerBodyHtml: `
        <header>${PUBLIC_NAV_HTML}</header>
        <main>
          <h1>Free Fire Tournament #${escapeHtml(rawId)}</h1>
          <p>${escapeHtml(description)}</p>
          <p><a href="/tournaments">Browse all Vlexa tournaments</a></p>
        </main>
        ${PUBLIC_FOOTER_HTML}
      `.trim()
    };
  }

  // Homepage fallback (`/`)
  const homeTitle = 'Vlexa – Free Fire Tournament Platform | Play & Win';
  const homeDescription =
    'Join Vlexa to participate in exciting Free Fire tournaments, compete with players, and showcase your gaming skills.';
  return {
    isPrivate: false,
    canonicalPath: '/',
    title: homeTitle,
    description: homeDescription,
    ogType: 'website',
    crawlerBodyHtml: `
      <header>${PUBLIC_NAV_HTML}</header>
      <main>
        <section>
          <h1>Compete &amp; Win in Free Fire Arena</h1>
          <p>Vlexa is an independently developed Free Fire Tournament Management Platform founded and developed by <a href="/about">Ankush Sharma</a>. Join daily Solo, Duo &amp; Squad matches with transparent room scheduling and live rankings.</p>
          <p><a href="/tournaments">Join Live Matches</a> | <a href="/live-rooms">Live Room ID</a> | <a href="/about">About the Founder</a></p>
        </section>
        <section>
          <h2>Fair Play Arena</h2>
          <p>Mobile-only lobbies with verified players and anti-cheat checks.</p>
          <h2>Fast UPI &amp; Rooms</h2>
          <p>Quick UPI verification and scheduled Room ID &amp; Password unlock.</p>
          <h2>Founder &amp; Developer</h2>
          <p>Independently developed by <a href="/about">Ankush Sharma</a> (<a href="https://github.com/ankush866" rel="noopener noreferrer">GitHub</a> · <a href="https://www.linkedin.com/in/ankush-sharma-4a9911414/" rel="noopener noreferrer">LinkedIn</a>).</p>
        </section>
      </main>
      ${PUBLIC_FOOTER_HTML}
    `.trim()
  };
}

function stripExistingMetaTag(
  html: string,
  attrName: 'name' | 'property',
  attrValue: string
): string {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `\\s*<meta\\s+[^>]*${attrName}=["']${escaped}["'][^>]*\\/?>`,
    'gi'
  );
  return html.replace(pattern, '');
}

function replaceOrInsertMeta(
  html: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): string {
  const cleaned = stripExistingMetaTag(html, attrName, attrValue);
  const tag = `<meta ${attrName}="${attrValue}" content="${content}" />`;
  return cleaned.replace(/<\/head>/i, `    ${tag}\n  </head>`);
}

function replaceCanonical(html: string, canonicalUrl: string | null): string {
  const cleaned = html.replace(/\s*<link\s+[^>]*rel=["']canonical["'][^>]*\/?>/gi, '');
  if (!canonicalUrl) return cleaned;
  return cleaned.replace(
    /<\/head>/i,
    `    <link rel="canonical" href="${canonicalUrl}" />\n  </head>`
  );
}

export function applyServerSeoToHtml(html: string, reqPath: string, requestHost?: string): string {
  const spec = getRouteSeoSpec(reqPath);
  const effectiveOrigin = resolveSafeSiteOrigin(requestHost);
  const canonicalUrl = `${effectiveOrigin}${spec.canonicalPath}`;
  const escapedTitle = escapeHtml(spec.title);
  const escapedDesc = escapeHtml(spec.description);
  const escapedUrl = escapeHtml(canonicalUrl);
  const escapedOgImage = escapeHtml(OG_IMAGE_URL);

  let out = html;

  // Replace single <title>
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`);

  // Replace core SEO & robots meta tags cleanly (zero duplicates)
  out = replaceOrInsertMeta(out, 'name', 'description', escapedDesc);
  out = replaceOrInsertMeta(out, 'name', 'robots', spec.isPrivate ? 'noindex, nofollow' : 'index, follow');

  // Canonical link (removed on private routes)
  out = replaceCanonical(out, spec.isPrivate ? null : escapedUrl);

  // Complete Open Graph metadata (WhatsApp, Telegram, Facebook, LinkedIn)
  out = replaceOrInsertMeta(out, 'property', 'og:type', spec.ogType);
  out = replaceOrInsertMeta(out, 'property', 'og:site_name', 'Vlexa');
  out = replaceOrInsertMeta(out, 'property', 'og:locale', OG_LOCALE);
  out = replaceOrInsertMeta(out, 'property', 'og:url', escapedUrl);
  out = replaceOrInsertMeta(out, 'property', 'og:title', escapedTitle);
  out = replaceOrInsertMeta(out, 'property', 'og:description', escapedDesc);
  out = replaceOrInsertMeta(out, 'property', 'og:image', escapedOgImage);
  out = replaceOrInsertMeta(out, 'property', 'og:image:secure_url', escapedOgImage);
  out = replaceOrInsertMeta(out, 'property', 'og:image:type', OG_IMAGE_TYPE);
  out = replaceOrInsertMeta(out, 'property', 'og:image:width', OG_IMAGE_WIDTH);
  out = replaceOrInsertMeta(out, 'property', 'og:image:height', OG_IMAGE_HEIGHT);
  out = replaceOrInsertMeta(out, 'property', 'og:image:alt', escapedTitle);

  // Complete Twitter/X Card metadata
  out = replaceOrInsertMeta(out, 'name', 'twitter:card', 'summary_large_image');
  out = replaceOrInsertMeta(out, 'name', 'twitter:url', escapedUrl);
  out = replaceOrInsertMeta(out, 'name', 'twitter:title', escapedTitle);
  out = replaceOrInsertMeta(out, 'name', 'twitter:description', escapedDesc);
  out = replaceOrInsertMeta(out, 'name', 'twitter:image', escapedOgImage);
  out = replaceOrInsertMeta(out, 'name', 'twitter:image:alt', escapedTitle);

  if (spec.extraJsonLd) {
    out = out.replace(/\s*<script\s+id=["']vlexa-page-jsonld["'][^>]*>[\s\S]*?<\/script>/gi, '');
    const jsonTag = `    <script id="vlexa-page-jsonld" type="application/ld+json">${JSON.stringify(spec.extraJsonLd)}</script>\n  </head>`;
    out = out.replace(/<\/head>/i, jsonTag);
  }

  if (spec.crawlerBodyHtml) {
    const noscriptBlock = `<noscript><div class="vlexa-noscript">${spec.crawlerBodyHtml}</div></noscript>`;
    if (out.includes('<!--SEO_NOSCRIPT_FALLBACK-->')) {
      out = out.replace('<!--SEO_NOSCRIPT_FALLBACK-->', noscriptBlock);
    } else {
      out = out.replace(/<\/body>/i, `${noscriptBlock}\n  </body>`);
    }
  }

  return out;
}
