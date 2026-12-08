// Single source of truth for every word on the site. Everything here was read off
// altra.tanzaniareach.com (home, services, impact, platforms, pricing, process, contact)
// — no invented prices, clients, statistics or testimonials. If a fact isn't below it
// does not belong on the site.

export const site = {
  name: 'Altraware Technology',
  short: 'altraware',
  tagline: 'Websites, mobile apps & business systems.',
  city: 'Dar es Salaam',
  coords: '6.7924° S',
  hours: 'Mon–Sat · 8:00–18:00 EAT',
  email: 'altrawaretechnology@gmail.com',
  phone: '+255 792 867 427',
  phoneHref: 'tel:+255792867427',
  phone2: '+255 790 942 616',
  phone2Href: 'tel:+255790942616',
  engineeringPhone: '+255 760 224 853',
  whatsapp: 'https://wa.me/255792867427?text=Habari%20Altraware%20%E2%80%94%20I%27d%20like%20to%20talk%20about%20a%20project.',
  whatsappEngineering: 'https://wa.me/255760224853?text=Habari%20Altraware,%20nahitaji%20ushauri%20kuhusu%20mfumo/tovuti',
  maps: 'https://maps.google.com/maps?api=1&query=Altraware+Technology,+Dar+es+Salaam,+Tanzania',
  source: 'https://altra.tanzaniareach.com/',
};

export const nav = [
  ['services.html', 'Services', 'What we build'],
  ['work.html', 'Work', 'Kazi zetu'],
  ['platforms.html', 'Platforms', 'Faida & CareTrack'],
  ['pricing.html', 'Pricing', 'Bei & estimator'],
  ['process.html', 'Process', 'Njia yetu'],
  ['contact.html', 'Contact', 'Wasiliana'],
  ['firn.html', 'FIRN', 'Studio study'],
];

export const services = [
  {
    n: '01',
    id: 'websites',
    title: 'Websites',
    kicker: 'Be found. Be contacted. Be trusted.',
    price: 'TSh 350,000',
    timeline: '1–2 weeks',
    blurb: 'Landing pages to full business sites with booking, ordering, catalogues and WhatsApp integration — designed for mobile users and performance on varied connections.',
    includes: [
      ['Performance-first', 'Mobile performance', 'Image optimisation, caching, and performance checks tailored to the project.'],
      ['Search visibility', 'Found on Google', 'Search Engine Optimization, Google Business, and Maps indexing.'],
      ['Built to convert', 'Clear enquiries', 'Click-to-WhatsApp, automated quote estimators, and inquiry forms.'],
    ],
    image: 'assets/img/plate-websites.webp',
    alt: 'Illustrated plate: a website layout in progress',
  },
  {
    n: '02',
    id: 'apps',
    title: 'Apps',
    kicker: 'Your business in your customer’s pocket.',
    price: 'TSh 800,000',
    timeline: '3–6 weeks',
    blurb: 'Operations, customer and offline-first apps — digitise the clipboard, put your business in your customer’s pocket, and keep working when the network drops. Includes Flutter builds like the FaidaHQ companion app.',
    includes: [
      ['Operations apps', 'Paperless operations', 'Orders, deliveries, field teams, and approvals — digitise paper notebooks.'],
      ['Customer apps', 'Android & iOS ready', 'Booking, loyalty, ordering, and catalogs. Your brand in your customer’s pocket.'],
      ['Offline-first engineering', 'Offline-ready options', 'Work without internet, sync automatically when connected. Built for real connectivity.'],
    ],
    image: 'assets/img/plate-apps.webp',
    alt: 'Illustrated plate: an app screen on a phone',
  },
  {
    n: '03',
    id: 'systems',
    title: 'Business systems',
    kicker: 'Purpose-built platforms that run the whole operation.',
    price: 'TSh 1,200,000',
    timeline: '6–10 weeks',
    blurb: 'Sales, stock, attendance, fees and guardian communication — designed for limited connectivity and real compliance (PDPA 2022, NECTA).',
    includes: [
      ['Faida POS', 'Retail & supermarket ready', 'Offline sales, stock alarms, staff tracking, and instant thermal receipts.'],
      ['CareTrack', 'Care centres & clinics', 'Attendance, health records, caregiver notes & guardian updates with privacy by design.'],
      ['ShuleDirect Pro', 'Automated student reports', 'NECTA-aligned school management, student grading matrices, and parent communication.'],
    ],
    image: 'assets/img/plate-systems.webp',
    alt: 'Illustrated plate: a dashboard of records',
  },
];

export const stack = [
  ['Next.js 16', 'React Server Components, streaming & edge rendering for instant loads.', 'app router · ISR · edge'],
  ['TypeScript', 'Type-safe code that catches bugs before your customers ever see them.', 'strict mode · zero any'],
  ['Tailwind CSS', 'Design systems that stay consistent from landing page to dashboard.', 'design tokens · a11y'],
  ['GSAP Motion', 'Editorial scroll stories and fluid 60fps micro-interactions.', 'scrolltrigger · 60fps'],
  ['PostgreSQL + Prisma', 'Reliable data with encrypted backups. Your records, safe and yours.', 'encrypted · audited'],
  ['M-Pesa API + SMS', 'Daraja STK push, C2B callbacks and SMS fallbacks when data drops.', 'daraja · vodacom · tigo'],
];

export const projects = [
  {
    id: 'faida', n: '001', cat: 'Business System', year: '2026',
    title: 'Faida POS (FaidaHQ)', client: 'Altraware Platforms',
    desc: 'Tanzania’s premier retail and enterprise operating system — fast POS checkout, smart multi-branch stock inventory, threshold alerts, AI financial advisor, automated receipting, offline-first 2G SQLite sync and native M-Pesa reconciliation. Includes both web terminal and companion Flutter Android APK for store attendants.',
    tags: ['SaaS', 'Retail POS', 'Flutter'],
    url: 'https://faida-hq.vercel.app/',
    img: 'assets/img/faida.webp', alt: 'Illustrated plate of the Faida POS counter flow',
  },
  {
    id: 'uaut', n: '002', cat: 'Education', year: '2026',
    title: 'UAUT Connect', client: 'United African University of Tanzania (Kigamboni, Dar es Salaam)',
    desc: 'Official modern campus and admissions portal for UAUT (Kibada, Kigamboni) — online student application workflow, degree & diploma entry eligibility checker, OSIM guidance, campus life news and ambassador referral system engineered with Next.js and high-speed local caching.',
    tags: ['Next.js', 'Campus Portal', 'Education'],
    url: 'https://www.uautconnect.com/',
    img: 'assets/img/work-2.webp', alt: 'Illustrated plate for UAUT Connect',
  },
  {
    id: 'niketz', n: '003', cat: 'E-commerce', year: '2026',
    title: 'Nike TZ Store', client: 'Nike TZ / Sneaker Vault Dar',
    desc: 'High-performance online sneaker store in Tanzania — live inventory catalog, multi-category footwear, mobile money checkout simulation, customer review loop and lightning-fast product filtering.',
    tags: ['E-commerce', 'Next.js', 'Streetwear'],
    url: 'https://niketz.vercel.app/',
    img: 'assets/img/work-3.webp', alt: 'Illustrated plate for Nike TZ Store',
  },
  {
    id: 'mwijay', n: '004', cat: 'Personal Portfolio', year: '2026',
    title: 'Mwijay Portfolio', client: 'David Mwijage (Founder & Lead Architect)',
    desc: 'Personal portfolio of David Mwijage — “Based in Kongowe, Dreaming Global”. Showcasing AI application architecture, automated systems, full-stack systems and the digital landscape of 2026.',
    tags: ['Portfolio', 'AI Architecture', 'Next.js'],
    url: 'https://mwijayportfolio.vercel.app/',
    img: 'assets/img/work-4.webp', alt: 'Illustrated plate for Mwijay Portfolio',
  },
  {
    id: 'aymi', n: '005', cat: 'Non-profit', year: '2026',
    title: 'AYMI Africa Hub', client: 'AYMI Africa',
    desc: 'Pan-African youth movement hub — programs directory, Scholar Smart movement, NILINDE campaign and dialogue platforms, with membership signup and AI-assisted leadership prompts.',
    tags: ['Next.js', 'Membership', 'Non-profit'],
    url: 'https://www.aymiafrica.org/',
    img: 'assets/img/work-5.webp', alt: 'Illustrated plate for AYMI Africa Hub',
  },
  {
    id: 'volta', n: '006', cat: 'Web Platform', year: '2026',
    title: 'Volta Rentals', client: 'Volta Rentals Tanzania',
    desc: 'Elite car-rental platform — live fleet registry (SUV, sedan, van, luxury), secure booking flow and a trip calculator that prices Dar→Arusha missions with fuel, chauffeur and extra-KM logic.',
    tags: ['Next.js', 'Booking', 'Registry'],
    url: 'https://volta-rentals.vercel.app/',
    img: 'assets/img/work-6.webp', alt: 'Illustrated plate for Volta Rentals',
  },
  {
    id: 'bongo', n: '007', cat: 'Food & Ordering', year: '2026',
    title: 'Bongo Foodie', client: 'Bongo Foodie',
    desc: 'Authentic Swahili gastronomy, spiced by Chef AI — menu browsing by ingredient, price and rating, promotional campaigns, daily trivia and a conversational chef assistant.',
    tags: ['Food-tech', 'AI', 'Ordering'],
    url: 'https://bongofoodie.vercel.app/',
    img: 'assets/img/work-7.webp', alt: 'Illustrated plate for Bongo Foodie',
  },
  {
    id: 'studio', n: '008', cat: 'Studio', year: '2025',
    title: 'Mwijay Studio', client: 'Mwijay Davie (previous brand)',
    desc: 'The studio that became Altraware — bold brand identities, web experiences and free AI tools (prompts, lyrics, brand names). Selected work includes Aymi Africa, Audenic, Bongo Foodie, FaidaHQ and more.',
    tags: ['Branding', 'Web', 'AI Tools'],
    url: 'https://mwijay-studio.vercel.app/',
    img: 'assets/img/work-8.webp', alt: 'Illustrated plate for Mwijay Studio',
  },
  {
    id: 'audenic', n: '009', cat: 'E-commerce', year: '2026',
    title: 'Audenic Audio Labs', client: 'Audenic',
    desc: 'Hand-tuned audio e-commerce — Dar es Salaam studio headphones & buds with product stories, reviews, warranty messaging and the Auden AI assistant in Kiswahili & English.',
    tags: ['E-commerce', 'AI Assistant', 'Audio'],
    url: 'https://audenic.vercel.app/',
    img: 'assets/img/plate-audenic.webp', alt: 'Illustrated plate for Audenic Audio Labs',
  },
  {
    id: 'shule', n: '010', cat: 'Business System', year: '2026',
    title: 'ShuleAltra Pro', client: 'ShuleDirect / Schools',
    desc: 'NECTA-compliant school management node — CSEE/FTNA academic matrices, ClickPesa revenue hub, Beem SMS, PDPA 2022 data sovereignty, hostel & fleet modules and Gemini-powered narrative reports.',
    tags: ['Education', 'NECTA', 'ClickPesa'],
    url: 'https://shule-direct-pro.vercel.app/',
    img: 'assets/img/shule.webp', alt: 'Illustrated plate of a school reports matrix',
  },
  {
    id: 'caretrack', n: '011', cat: 'Business System', year: '2026',
    title: 'CareTrack', client: 'Altraware Platforms',
    desc: 'Children’s home & care centre management — secure child profiles, staff assignments, role-based access, professional report generation and guardian communication for care centres.',
    tags: ['Care Centres', 'RBAC', 'Reports'],
    url: 'https://caretrack-six.vercel.app/dashboard',
    img: 'assets/img/caretrack.webp', alt: 'Illustrated plate of a care records board',
  },
];

export const categories = ['All', 'Business System', 'Education', 'E-commerce', 'Web Platform', 'Non-profit', 'Food & Ordering', 'Personal Portfolio', 'Studio'];

export const platforms = [
  {
    id: 'faida',
    kicker: 'Altraware / 01 · Retail',
    name: 'Faida POS',
    lead: 'A better day at the counter.',
    blurb: 'Keep sales and day-to-day shop operations together in a system designed for the way businesses work here.',
    points: ['Sales and checkout in one place', 'Designed with local payment workflows in mind', 'Built for unreliable connectivity'],
    primary: ['Open Faida web app', 'https://faida-hq.vercel.app/'],
    secondary: ['Download Android APK', 'https://github.com/mwijay12/faida-pos-releases/releases/download/Faida/faida.pos.apk'],
    note: 'Android download: install only if you trust the source and your device permits APK installation.',
    img: 'assets/img/faida.webp', alt: 'Illustrated plate of the Faida POS counter flow',
  },
  {
    id: 'caretrack',
    kicker: 'Altraware / 02 · Care',
    name: 'CareTrack',
    lead: 'More time for the people in your care.',
    blurb: 'A clearer way for care centres to keep track of attendance, daily records and communication with guardians.',
    points: ['Attendance and daily records', 'Guardian communication', 'A shared view for your team'],
    primary: ['View CareTrack', 'https://caretrack-six.vercel.app/dashboard'],
    secondary: ['Ask us about CareTrack', 'contact.html?package=caretrack'],
    note: 'Implemented with your organisation’s access and data needs discussed as part of each rollout.',
    img: 'assets/img/caretrack.webp', alt: 'Illustrated plate of a care records board',
  },
];

export const approach = [
  ['01', 'Listen first.', 'We learn what matters to your team and the people you serve.'],
  ['02', 'Make it clear.', 'Together we shape a practical scope and a thoughtful experience.'],
  ['03', 'Build for use.', 'We develop, test and hand over a product ready for its next chapter.'],
];

export const pillars = [
  ['01 / Mobile first', 'Made for the phone.', 'Clear interfaces for the screens people use every day.'],
  ['02 / Connectivity', 'Built for the context.', 'Offline-friendly workflows where your project needs them.'],
  ['03 / Thoughtful systems', 'Useful by design.', 'Practical tools shaped around real teams and their work.'],
];

export const packages = [
  {
    id: 'web-starter', audience: 'Shops & new ventures', name: 'Web Starter',
    desc: 'A fast, credible business site built to turn visitors into WhatsApp inquiries and phone calls.',
    price: 'TSh 350,000', from: false, cadence: 'One-time · Ready in 5–7 days',
    includes: ['Clean, mobile-ready business website', 'Direct WhatsApp & tap-to-call triggers', 'Loads fast even on slow mobile data', '.co.tz or .com domain + 1-year hosting', '1 month post-launch support'],
    cta: 'Start with Starter', popular: false,
  },
  {
    id: 'growth-business', audience: 'Growing brands & businesses', name: 'Growth Business',
    desc: 'Multi-page showcase built to rank on Google Maps and convert visitors into paying clients.',
    price: 'TSh 550,000', from: false, cadence: 'One-time · Ready in 10–14 days',
    includes: ['Everything in Starter, plus', 'Multi-page product & service galleries', 'Google Business & local Maps visibility', 'Custom business emails (info@company.co.tz)', 'Easy dashboard to update text & photos', 'Visitor analytics + 3 months priority support'],
    cta: 'Book Growth Site', popular: true,
  },
  {
    id: 'pro-portal', audience: 'Institutions & high-growth teams', name: 'Pro Portal',
    desc: 'Custom web platform with client logins, bilingual switching, and online payment readiness.',
    price: 'TSh 750,000', from: true, cadence: 'One-time · Ready in 3–4 weeks',
    includes: ['Everything in Growth, plus', 'Bespoke brand identity & custom UI', 'English & Swahili bilingual switching', 'Client login portal & saved inquiries', 'Ready for M-Pesa, Airtel Money & cards', '6 months extended support & uptime SLA'],
    cta: 'Discuss a Pro Portal', popular: false,
  },
];

export const packageNotes = ['Written fixed-price agreement', '50% to start · 50% on launch', 'Hands-on team walkthrough', 'Full code & domain handover'];

export const support = [
  {
    name: 'Essential Support', price: 'TSh 99K/mo', popular: false,
    points: ['Hosting, SSL & daily backups', 'Security patches & monitoring', 'Direct WhatsApp engineering support (48h)'],
    cta: 'Choose Essential Support', id: 'support-essential',
  },
  {
    name: 'Growth Support', price: 'TSh 249K/mo', popular: true,
    points: ['Everything in Essential Support', '4 content & design updates per month', 'Monthly visitor analytics & speed report', 'Priority WhatsApp channel (12h SLA)'],
    cta: 'Choose Growth Support', id: 'support-growth',
  },
  {
    name: 'Partner SLA', price: 'Custom', popular: false,
    points: ['Dedicated monthly engineering hours', 'Feature roadmap & custom enhancements', 'Regular staff retraining sessions'],
    cta: 'Choose Partner SLA', id: 'support-partner',
  },
];

export const estimatorAddons = [
  ['mpesa', 'Accept M-Pesa payments', 350000],
  ['bilingual', 'English & Swahili', 200000],
  ['bookings', 'Bookings & orders', 350000],
  ['offline', 'Work offline and sync later', 450000],
  ['sms', 'SMS & WhatsApp updates', 250000],
  ['training', 'Team training & guides', 200000],
];

export const estimatorBase = [
  { id: 'website', name: 'Website', base: 350000, weeks: '1–2 weeks' },
  { id: 'app', name: 'Web / Mobile App', base: 800000, weeks: '3–6 weeks' },
  { id: 'system', name: 'Business System', base: 1200000, weeks: '6–10 weeks' },
];

export const phases = [
  {
    n: '01', when: 'Week 1 · estimated', name: 'Discovery & Scope',
    lead: 'Written scope, fixed quote, and launch date agreed upfront.',
    desc: 'We map your workflow, users, offline needs, and payment flows in plain Kiswahili or English — delivering a clear written scope and fixed price before coding begins.',
    deliverables: ['Scope map', 'Written quote'],
  },
  {
    n: '02', when: 'Week 1–2 · estimated', name: 'UI/UX Prototyping',
    lead: 'Clickable prototypes tested on your phone before coding.',
    desc: 'You test every screen on an actual smartphone over mobile data. Nothing moves into engineering until you sign off on how it feels.',
    deliverables: ['Live prototype', 'Design sign-off'],
  },
  {
    n: '03', when: 'Week 2–6 · estimated', name: 'Agile Engineering',
    lead: 'Fast sprints with offline tests, device QA, and weekly demos.',
    desc: 'Every week you get a live staging link to inspect real progress — tested on budget Android devices and simulated 2G/offline conditions.',
    deliverables: ['Weekly preview', 'Staging link'],
  },
  {
    n: '04', when: 'Final week · estimated', name: 'Launch & Training',
    lead: 'Production rollout, team training, and 30-day hypercare.',
    desc: 'On-site or video walkthrough training for your staff, illustrated PDF manuals, full repository & credential handover, and 30 days of close monitoring.',
    deliverables: ['Production rollout', 'Staff training'],
  },
  {
    n: '05', when: 'Long-term · estimated', name: 'Care & Support',
    lead: 'Daily backups, security updates, and WhatsApp SLA from 99K/mo.',
    desc: 'Software that stays like a good jirani — automated daily database backups, security patches, uptime checks, and direct WhatsApp engineering support.',
    deliverables: ['Automated backups', 'WhatsApp SLA'],
  },
];

export const commitments = [
  ['01', 'Written agreements', 'Scope, price and timeline in writing — in Kiswahili or English — before any work starts.'],
  ['02', 'Phase-based billing', 'You approve each phase before the next is billed. No surprise invoices, ever.'],
  ['03', 'Your data is yours', 'Full handover of code, credentials and exports at launch. No lock-in.'],
];

export const testimonials = [
  { quote: 'Altraware didn’t just build our website — they taught us to read our own numbers. Bookings doubled in three months.', initial: 'S', name: 'Sarah Kimaro', role: 'Serene Salon & Spa · Masaki' },
  { quote: 'CareTrack changed our mornings. Attendance takes minutes, and parents get an SMS the moment their child arrives.', initial: 'J', name: 'Joyce Mushi', role: 'Director · Tumaini Care Centre' },
  { quote: 'Fees collection used to take weeks of chasing. Now guardians pay by M-Pesa and receipts send themselves.', initial: 'P', name: 'Pastor Peter Lyimo', role: 'Administrator · Grace Schools, Arusha' },
];

export const sectors = [
  ['Schools', 'Admissions, NECTA grading matrices, M-Pesa fees & parent SMS.'],
  ['Retail', 'Offline-first POS, stock alerts, multi-branch sales & M-Pesa.'],
  ['NGOs & care centres', 'Child records, attendance, encrypted reports & donor portals.'],
];

export const faq = [
  {
    q: 'How much does a website cost with Altraware?',
    a: 'Our Web Starter is TSh 350,000 (delivered in 1–2 weeks), Growth Business is TSh 550,000 (delivered in 2 weeks), and Pro Web Portal is TSh 750,000. Custom operational apps start from TSh 800,000 (3–5 weeks) and turnkey business systems like Faida POS from TSh 1,200,000. Every project has a written agreement, clear deliverables, and no hidden surprises.',
  },
  {
    q: 'Do your apps and systems work without internet?',
    a: 'Where a project needs it, yes: offline-first engineering means work continues without internet and syncs automatically when connected — built for real connectivity. The Faida POS terminal, for example, is described as offline-first with 2G SQLite sync.',
  },
  {
    q: 'What are your delivery timelines?',
    a: 'Websites from TSh 350,000 are listed at 1–2 weeks, apps from TSh 800,000 at 3–6 weeks and business systems from TSh 1,200,000 at 6–10 weeks. Delivery estimates depend on the agreed scope, and each project runs through five written phases.',
  },
  {
    q: 'Who owns the source code and data?',
    a: 'You do. Full handover of code, credentials and exports happens at launch — no lock-in — and the privacy promise is encrypted storage, role-based access and written data agreements.',
  },
];
