export interface StaticPageRecord {
  id: string;
  title: string;
  slug: string;
  content: string;
  meta_title: string;
  meta_description: string;
  is_published: number;
  is_system: number;
  version: number;
  updated_at: string;
}

const STATIC_PAGE_UPDATED_AT = '2026-11-21T12:00:00.000Z';

export const STATIC_PAGES: StaticPageRecord[] = [
  {
    id: '1',
    title: 'About Us',
    slug: 'about-us',
    content: `
      <h2>Welcome to Vlexa</h2>
      <p><strong>Vlexa</strong> is an independently developed Free Fire Tournament Management Platform founded and developed by <a href="/about">Ankush Sharma</a>.</p>
      <p>Our goal is to provide mobile esports players with an organized, transparent arena for competitive Solo, Duo, and Squad matches with clear IST schedules, verified slot tracking, and fair play enforcement.</p>
      <h3>What Vlexa Offers</h3>
      <ul>
        <li>Structured Solo, Duo, and Squad Free Fire tournaments with transparent prize pools and slot availability.</li>
        <li>Scheduled Room ID and Password delivery for verified match participants.</li>
        <li>Clear tournament rules, rankings, and dedicated player support.</li>
      </ul>
    `.trim(),
    meta_title: 'About Vlexa – Free Fire Tournament Platform',
    meta_description: 'About Vlexa, an independently developed Free Fire competitive tournament platform.',
    is_published: 1,
    is_system: 1,
    version: 1,
    updated_at: STATIC_PAGE_UPDATED_AT
  },
  {
    id: '2',
    title: 'Contact Us',
    slug: 'contact-us',
    content: `
      <h2>Contact Vlexa Support</h2>
      <p>Need help with a tournament registration, UPI verification, or Room ID access? Reach our support team using the channels below.</p>
      <h3>Support Channels</h3>
      <ul>
        <li><strong>In-App Support Tickets:</strong> Sign in to your player account and open a ticket in the Support tab of your Profile for fastest resolution.</li>
        <li><strong>WhatsApp Helpline:</strong> Available in your Profile footer for urgent match-day queries.</li>
        <li><strong>Founder &amp; Platform Details:</strong> Visit <a href="/about">About the Founder</a> for official developer links.</li>
      </ul>
    `.trim(),
    meta_title: 'Contact Support | Vlexa',
    meta_description: 'Contact support for Vlexa tournaments.',
    is_published: 1,
    is_system: 1,
    version: 1,
    updated_at: STATIC_PAGE_UPDATED_AT
  },
  {
    id: '3',
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    content: `
      <h2>Privacy Policy</h2>
      <p>At <strong>Vlexa</strong>, we respect player privacy and only collect the information strictly needed to operate competitive Free Fire tournaments, verify match entries, and distribute prizes.</p>
      <h3>1. Information We Collect</h3>
      <ul>
        <li><strong>Account Information:</strong> Your Google Sign-In name, email address, and profile avatar used to authenticate your Vlexa account.</li>
        <li><strong>Player Gaming Profile:</strong> Your username, Free Fire UID, In-Game Name (IGN), and WhatsApp contact number provided during registration for match coordination and fair-play verification.</li>
        <li><strong>Entry Verification Records:</strong> UPI transaction references (UTR) and payment screenshots uploaded when joining paid tournaments.</li>
      </ul>
      <h3>2. How We Use Your Data</h3>
      <ul>
        <li>To assign match slots, verify tournament entry fees, and unlock Room ID and Password credentials for approved players.</li>
        <li>To prevent duplicate accounts, emulator bypasses, or fraudulent payment claims.</li>
        <li>To contact winners and send important match notifications inside your dashboard.</li>
      </ul>
      <h3>3. Data Protection &amp; Sharing</h3>
      <p>Vlexa does not sell, rent, or trade player personal data to third-party advertisers. Access to private contact details and payment receipts is restricted by database security rules strictly to you and authorized platform administrators.</p>
      <h3>4. Your Rights &amp; Contact</h3>
      <p>You may update your profile details at any time from your player dashboard or request account assistance through <a href="/page/contact-us">Contact Support</a>. Please also review our <a href="/page/terms-and-conditions">Terms &amp; Conditions</a> and <a href="/page/refund-policy">Refund Policy</a>.</p>
    `.trim(),
    meta_title: 'Privacy Policy | Vlexa',
    meta_description: 'Read how Vlexa handles tournament registration data and player privacy.',
    is_published: 1,
    is_system: 1,
    version: 1,
    updated_at: STATIC_PAGE_UPDATED_AT
  },
  {
    id: '4',
    title: 'Terms & Conditions',
    slug: 'terms-and-conditions',
    content: `
      <h2>Terms &amp; Conditions</h2>
      <p>By accessing or participating in tournaments on <strong>Vlexa</strong>, you agree to comply with the following platform rules and eligibility guidelines.</p>
      <h3>1. Eligibility &amp; Account Integrity</h3>
      <ul>
        <li>Players must register with an accurate Free Fire UID, In-Game Name (IGN), and valid WhatsApp contact number.</li>
        <li>All Vlexa matches are strictly mobile-only (Android / iOS). Use of PC emulators, third-party scripts, hacks, or teaming results in immediate disqualification and account suspension.</li>
      </ul>
      <h3>2. Slot Registration &amp; Verification</h3>
      <ul>
        <li>Tournament slots are confirmed only after completing the entry submission and receiving Admin verification of your UPI payment.</li>
        <li>Unpaid or incomplete registration attempts do not reserve a room slot and may be cancelled by the player or Admin prior to approval.</li>
      </ul>
      <h3>3. Room Credentials &amp; Match Conduct</h3>
      <ul>
        <li>Approved participants receive custom Room ID and Password credentials on the Live Rooms view before match start (IST).</li>
        <li>Sharing Room ID or Password details with non-participants is strictly prohibited and leads to permanent ban without refund.</li>
      </ul>
      <h3>4. Prizes &amp; Refunds</h3>
      <p>Match results and prize distributions are processed after post-match verification. Refunds are governed by our <a href="/page/refund-policy">Refund Policy</a>. For full gameplay rules, read <a href="/page/tournament-rules">Tournament Rules</a>.</p>
    `.trim(),
    meta_title: 'Terms & Conditions | Vlexa',
    meta_description: 'Review official platform terms and conditions for participating on Vlexa.',
    is_published: 1,
    is_system: 1,
    version: 1,
    updated_at: STATIC_PAGE_UPDATED_AT
  },
  {
    id: '5',
    title: 'Refund Policy',
    slug: 'refund-policy',
    content: `
      <h2>Refund Policy</h2>
      <p>Vlexa follows a clear and transparent refund policy for all tournament entry fees.</p>
      <h3>1. Match Cancellation by Organizers</h3>
      <p>Full refunds are issued within 24 hours if a scheduled match is cancelled by Vlexa organizers due to technical issues or insufficient lobby capacity.</p>
      <h3>2. Unapproved or Cancelled Submissions</h3>
      <p>If your payment submission is rejected due to incorrect details or cancelled before approval, no verified slot is consumed. Reach out via Support Tickets with your UTR reference if you believe an amount was deducted.</p>
      <h3>3. Non-Refundable Cases</h3>
      <ul>
        <li>Failure to join the custom room before the scheduled closing time after credentials are unlocked.</li>
        <li>Disqualification due to emulator usage, hacking, teaming, or sharing Room credentials.</li>
      </ul>
    `.trim(),
    meta_title: 'Refund Policy | Vlexa',
    meta_description: 'Understand match cancellation and entry fee refund guidelines on Vlexa.',
    is_published: 1,
    is_system: 1,
    version: 1,
    updated_at: STATIC_PAGE_UPDATED_AT
  },
  {
    id: '6',
    title: 'Tournament Rules',
    slug: 'tournament-rules',
    content: `
      <h2>Official Free Fire Rules</h2>
      <ul>
        <li><strong>Scoring System:</strong> 1st Place (Booyah): 12 pts, 2nd Place: 9 pts, 3rd Place: 8 pts, plus 1 point per verified elimination unless stated otherwise in the match card.</li>
        <li><strong>Device Policy:</strong> Mobile devices only (Android / iOS). No PC emulators, macros, GFX tools, or scripts.</li>
        <li><strong>Room Entry:</strong> Join the custom room using your registered Free Fire IGN and slot at least 10 minutes before match start time (IST).</li>
        <li><strong>Disputes:</strong> Any rule violation report must include clear match screenshots/recordings submitted via Support Tickets.</li>
      </ul>
    `.trim(),
    meta_title: 'Tournament Rules & Fair Play | Vlexa',
    meta_description: 'Read official Free Fire mobile tournament rules and fair play policies on Vlexa.',
    is_published: 1,
    is_system: 1,
    version: 1,
    updated_at: STATIC_PAGE_UPDATED_AT
  },
  {
    id: '7',
    title: 'Fair Play Policy',
    slug: 'fair-play-policy',
    content: `
      <h2>Fair Play &amp; Anti-Cheat Policy</h2>
      <p>Vlexa enforces a strict zero-tolerance policy against aimbots, wallhacks, location hacks, teaming in Solo/Duo lobbies, account sharing, and PC emulators.</p>
      <p>Players found violating competitive integrity are immediately removed from standings, forfeit all winnings, and receive a permanent platform ban.</p>
    `.trim(),
    meta_title: 'Fair Play & Anti-Cheat Policy | Vlexa',
    meta_description: 'Review Vlexa fair play standards and zero-tolerance anti-cheat guidelines for Free Fire.',
    is_published: 1,
    is_system: 1,
    version: 1,
    updated_at: STATIC_PAGE_UPDATED_AT
  }
];

export const STATIC_LEGAL_SLUGS = new Set<string>(STATIC_PAGES.map((p) => p.slug));

export function getStaticPageBySlug(slug: string): StaticPageRecord | null {
  const clean = String(slug || '').trim().toLowerCase();
  return STATIC_PAGES.find((p) => p.slug === clean) || null;
}

export function isStaticLegalPath(pathname?: string): boolean {
  if (typeof window === 'undefined' && !pathname) return false;
  const raw = pathname ?? `${window.location.pathname}${window.location.hash}`;
  const hashRoute = raw.includes('#') ? raw.split('#')[1] : '';
  const route = (hashRoute.startsWith('/') ? hashRoute : raw).split('?')[0].replace(/\/+$/, '') || '/';
  if (!route.startsWith('/page/')) return false;
  const slug = route.slice('/page/'.length).trim().toLowerCase();
  return STATIC_LEGAL_SLUGS.has(slug);
}
