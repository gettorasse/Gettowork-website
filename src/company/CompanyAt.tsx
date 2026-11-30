import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SectionDock, type DockItem } from './SectionDock.tsx';
import { interceptClick, BUSINESS_PATH, WORKERS_PATH } from '../router.ts';
import './company.css';
import './company-light.css';
import './company-at.css';

// "Tietoa yrityksestä", Airtasker-henkinen vaalea ilme: valkoinen pohja, isot tiiviit otsikot,
// sininen ja laivastonsininen pinta, kelluvat käyttöliittymäkortit ja Get to Workin omat 3D-hahmot.
// Sisältö (29.11.2026): Get to Work -konseptikuvaus yhdistettynä aiempaan sivuun. Yhdistelmämalli:
// PRO-töissä Get to Work vastaa lopputuloksesta, Crewit kootaan omista tekijöistä ja kumppaneista.
// Asiakas saa yhden selkeän ehdotuksen. Suunnitteilla olevat asiat on merkitty esimerkeiksi.

const EMAIL = 'rasmus@gettowork.fi';
const ORDER_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Työtilaus')}&body=${encodeURIComponent('Mitä pitää saada tehdyksi:\n\nMissä:\n\nMilloin:\n')}`;
const PARTNER_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Kumppaniksi')}`;
const WORK_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Tekijäksi Get to Workiin')}`;
const IMG = '/img/tietoa';

/** Otsikko- ja leipätekstifontit (Anton Formulan tilalla, Manrope kuten Airtaskerilla). */
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;500;600;700&display=swap';
function useFonts() {
  useEffect(() => {
    if (document.querySelector(`link[href="${FONTS_HREF}"]`)) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = FONTS_HREF;
    document.head.appendChild(l);
  }, []);
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Lisää [data-reveal]-elementeille luokan is-in, kun ne tulevat näkyviin (kerran). */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (reduced() || !('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('is-in')); return; }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
    items.forEach(i => io.observe(i));
    return () => io.disconnect();
  }, [root]);
}

/** Onko elementti tullut näkyviin (kerran). */
function useInView<T extends HTMLElement>(threshold = 0.4) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced() || !('IntersectionObserver' in window)) { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}


/** Onko elementti näkyvissä juuri nyt (automaattinen vaihto pysähtyy, kun osio on pois näkyvistä). */
function useVisible<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

/** Vaihtaa kohtaa itsestään, kun osio näkyy, kunnes käyttäjä valitsee itse. */
function useCycle(count: number, ms: number, active: boolean) {
  const [i, setI] = useState(0);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!active || touched || reduced()) return;
    const t = window.setInterval(() => setI(x => (x + 1) % count), ms);
    return () => window.clearInterval(t);
  }, [active, touched, count, ms]);
  const pick = (n: number) => { setTouched(true); setI(n); };
  return [i, pick] as const;
}

const d = (n: number) => ({ '--d': `${n * 90}ms` } as CSSProperties);
const v = (k: string, val: number | string) => ({ [k]: val } as CSSProperties);

const Check = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;

const ICONS: Record<string, string> = {
  box: 'M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.27 6.96L12 12.01l8.73-5.05M12 22.08V12',
  calendar: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18',
  home: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10',
  drop: 'M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z',
  bell: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
  thumb: 'M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3',
  ok: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  euro: 'M18 6.5a7 7 0 1 0 0 11M3 10h11M3 14h11',
  doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8',
  users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  tool: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
  truck: 'M1 3h15v13H1zM16 8h4l3 3v5h-7zM5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  mic: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  zap: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  grad: 'M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5',
  heart: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z',
  arrow: 'M5 12h14M12 5l7 7-7 7',
  monitor: 'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 21h8M12 17v4',
  trend: 'M23 6l-9.5 9.5-5-5L1 18M17 6h6v6',
  sparkle: 'M12 3l1.9 5.8L20 10.7l-5.6 2.2L12 19l-2.4-6.1L4 10.7l6.1-1.9zM19 3v4M21 5h-4',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35',
};
const Icon = ({ n }: { n: string }) => <svg className="at-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[n]} /></svg>;

/** Pyöreä kasvokuva 3D-hahmosta. */
const Face = ({ c, className = '' }: { c: string; className?: string }) =>
  <span className={`at-face ${className}`}><img src={`${IMG}/${c}.webp`} alt="" loading="lazy" /></span>;

const DOCK_OVERVIEW: DockItem[] = [
  { id: 'tarve', label: 'Kerro tarve' },
  { id: 'tehdyt', label: 'Mitä tehdään' },
  { id: 'turva', label: 'Turva' },
  { id: 'tienaa', label: 'Tekijöille' },
  { id: 'visio', label: 'Visio' },
];
const DOCK_BUSINESS: DockItem[] = [
  { id: 'miksi', label: 'Miksi' },
  { id: 'mita-teemme', label: 'Mitä teemme' },
  { id: 'nain-se-toimii', label: 'Näin se toimii' },
  { id: 'laatu', label: 'Laatu' },
  { id: 'pro', label: 'PRO' },
];
const DOCK_WORKERS: DockItem[] = [
  { id: 'tyontekijoille', label: 'Ala tienata' },
  { id: 'crews', label: 'Crewit' },
  { id: 'meista', label: 'Meistä' },
];

/** Sisäinen linkki toiselle sivulle (sovelluksen sisällä, uusi välilehti toimii normaalisti). */
const Go = ({ to, className, children }: { to: string; className?: string; children: React.ReactNode }) =>
  <a className={className} href={to} onClick={e => interceptClick(e, to)}>{children}</a>;

function Shell({ dock, children }: { dock: DockItem[]; children: (ref: React.RefObject<HTMLHeadingElement | null>) => React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFonts();
  useReveal(root);
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, []);
  return <main ref={root} lang="fi" className="at co--light">
    {children(headingRef)}
    <SectionDock items={dock} />
  </main>;
}

/** Yleinen etusivu: Get to Workin visio Airtaskerin etusivun rakenteella. */
export function Company() {
  return <Shell dock={DOCK_OVERVIEW}>{ref => <>
    <Hero headingRef={ref} t1="Mitä pitäisi" t2="saada tehtyä?"
      sub="Kerro tarve. Get to Work pilkkoo työn osiin ja kokoaa siihen oikeat ihmiset: yhden tekijän tai kokonaisen Crew'n."
      primary={{ label: 'Yrityksille', to: BUSINESS_PATH }} secondary={{ label: 'Tekijöille', to: WORKERS_PATH }}
      chips={['Tekoäly etuovena', 'Yksi tekijä tai Crew', 'Homma hoidetaan']} />
    <ProBanner />
    <PostNeed />
    <JobsRail />
    <TrustOverview />
    <EarnBand />
    <Stories />
    <Paths />
    <Closing />
  </>}</Shell>;
}

/** Yrityksille: ongelmasta ratkaisuun. */
export function ForBusiness() {
  return <Shell dock={DOCK_BUSINESS}>{ref => <>
    <Hero headingRef={ref} kicker="Yrityksille" t1="Kerro ongelma." t2="Me ratkaisemme sen."
      sub="Tekoäly tekee tarpeestasi suunnitelman ja hinnan, ja kokoaa siihen yhden tekijän tai kokonaisen Crew'n."
      primary={{ label: 'Kerro tarpeesi ilmaiseksi', href: ORDER_HREF }} secondary={{ label: 'Kysy PRO:sta', href: '#pro' }}
      note="Kehitämme Get to Workia parhaillaan. Ensimmäiset työt toteutamme yhdessä kumppaniyritystemme kanssa." />
    <Why />
    <WhatWeDo />
    <HowItWorks />
    <Quality />
    <Pro />
    <Closing />
  </>}</Shell>;
}

/** Tekijöille: helppo alku, Crewit ja yhteisö. */
export function ForWorkers() {
  return <Shell dock={DOCK_WORKERS}>{ref => <>
    <Hero headingRef={ref} kicker="Tekijöille" t1="Ala tienata" t2="Get to Workissa."
      sub="Aloita yksittäisistä tehtävistä, kasva Crew'n jäseneksi. Me hoidetaan paperit, sinä hoidat homman."
      primary={{ label: 'Ilmoittaudu tekijäksi', href: WORK_HREF }} secondary={{ label: 'Näin Crewit syntyvät', href: '#crews' }}
      figs={['c05-punakihara', 'c08-pinkki']}
      note="Kokoamme parhaillaan ensimmäisiä tekijöitä ja Crewejä." />
    <Workers />
    <Crews />
    <About />
    <Closing />
  </>}</Shell>;
}

/** Kelluva käyttöliittymäkortti kuvan päällä. */
function Float({ className, k, v: val, big }: { className: string; k: string; v?: string; big?: string }) {
  return <div className={`at-float ${className}`} aria-hidden="true">
    <span className="at-float__k">{k}</span>
    {(val || big) && <span className="at-float__row">{val && <span className="at-float__v">{val}</span>}{big && <b>{big}</b>}</span>}
  </div>;
}
const Pill = ({ className, icon, t, s }: { className: string; icon: string; t: string; s?: string }) =>
  <div className={`at-pill ${className}`} aria-hidden="true"><span className="at-pill__i"><Icon n={icon} /></span>{t}{s && <small>{s}</small>}</div>;

// --- Avaus -----------------------------------------------------------------------------

type Btn = { label: string; href?: string; to?: string };
const BtnLink = ({ b, cls }: { b: Btn; cls: string }) => b.to
  ? <Go to={b.to} className={cls}>{b.label} <span aria-hidden="true">→</span></Go>
  : <a className={cls} href={b.href}>{b.label}</a>;

function Hero({ headingRef, kicker = 'Get to Work', t1, t2, sub, primary, secondary, note, chips, figs = ['c07-pipo', 'c02-lasit'] }: {
  headingRef: React.RefObject<HTMLHeadingElement | null>; kicker?: string; t1: string; t2: string; sub: string;
  primary: Btn; secondary: Btn; note?: string; chips?: string[]; figs?: string[];
}) {
  return <section className="at-hero" aria-labelledby="at-hero-title">
    <div className="at-hero__card">
      <img className="at-hero__fig at-hero__fig--l" src={`${IMG}/${figs[0]}.webp`} alt="" />
      <img className="at-hero__fig at-hero__fig--r" src={`${IMG}/${figs[1]}.webp`} alt="" />
      <div className="at-hero__inner">
        <p className="at-kicker">{kicker}</p>
        <h1 id="at-hero-title" ref={headingRef} tabIndex={-1} className="at-hero__title">
          <span>{t1}</span> <span className="at-hero__accent">{t2}</span>
        </h1>
        <p className="at-hero__sub">{sub}</p>
        <div className="at-hero__btns">
          <BtnLink b={primary} cls="at-btn at-btn--pri at-btn--wide" />
          <BtnLink b={secondary} cls="at-btn at-btn--soft at-btn--wide" />
        </div>
        {chips && <ul className="at-hero__chips">{chips.map((c, n) => <li key={c}><Icon n={['zap', 'users', 'ok'][n] ?? 'ok'} />{c}</li>)}</ul>}
        {note && <p className="at-hero__beta">{note}</p>}
        <p className="at-hero__foot" lang="en">Better ways to get work done.<br />Better ways to get to work.</p>
      </div>
    </div>
  </section>;
}

// --- Yleinen etusivu: Airtaskerin etusivun rakenne ---------------------------------------

/** PRO-banneri (Airtaskerin Membership-nauhan paikalla). */
function ProBanner() {
  return <section className="at-c at-banner-wrap" aria-labelledby="at-banner-title">
    <div className="at-banner" data-reveal>
      <div>
        <p className="at-banner__k"><span lang="en">Get to Work PRO</span> · kehitteillä</p>
        <h2 id="at-banner-title" className="at-banner__t">Kumppani, ei vain tekijöitä.</h2>
        <p className="at-banner__d">Oma vastuuhenkilö, useampi Crew ja kuukausiraportti yhdellä sopimuksella.</p>
        <div className="at-banner__btns">
          <Go to={BUSINESS_PATH} className="at-btn at-btn--ink">Yrityksille <span aria-hidden="true">→</span></Go>
        </div>
      </div>
      <div className="at-banner__cards" aria-hidden="true">
        <div className="at-mcard at-mcard--back"><span lang="en">Get to Work</span><b>PRO</b></div>
        <div className="at-mcard"><span lang="en">Get to Work</span><b>PRO</b><i>Crew Manager · Asiakas Oy</i></div>
      </div>
    </div>
  </section>;
}

/** Kerro tarve sekunneissa: vasemmalla askeleet, oikealla osaajat liukuvat kahdessa sarakkeessa. */
function PostNeed() {
  return <section id="tarve" className="at-c at-post" aria-labelledby="at-post-title">
    <div className="at-post__text">
      <h2 id="at-post-title" className="at-h2 at-ink" data-reveal>Kerro tarpeesi sekunneissa</h2>
      <p className="at-lead" data-reveal>Puhu tai kirjoita omin sanoin. Tekoäly tekee siitä suunnitelman ja kokoaa siihen oikeat ihmiset.</p>
      <ol className="at-steps at-steps--small" data-reveal>
        {['Kerro, mitä pitää saada tehtyä', 'Saat suunnitelman ja hinnan', 'Yksi tekijä tai Crew hoitaa homman'].map((t, i) =>
          <li key={t}><span className="at-steps__n">{i + 1}</span><span><b>{t}</b></span></li>)}
      </ol>
      <a className="at-btn at-btn--pri" href={ORDER_HREF} data-reveal>Kerro tarpeesi</a>
    </div>
    <div className="at-post__box" data-reveal>
      <div className="at-marq at-marq--grid">
        <div className="at-marq__track" style={v('--n', PROS.length / 2)}>
          <ul className="at-marq__list">{PROS.map(p => <li key={p.role}><ProCard p={p} /></li>)}</ul>
          <ul className="at-marq__list" aria-hidden="true">{PROS.map(p => <li key={p.role}><ProCard p={p} hidden /></li>)}</ul>
        </div>
      </div>
      <Go to={BUSINESS_PATH} className="at-post__more">Katso, miten Get to Work toimii <span aria-hidden="true">→</span></Go>
    </div>
  </section>;
}

const JOB_TABS = [
  { k: 'Siivous', i: 'drop', jobs: [['Toimiston loppusiivous', 'Crew'], ['Rakennussiivous remontin jälkeen', 'Crew'], ['Ikkunanpesu kahvilaan', '1 tekijä'], ['Viikkosiivous studiolle', '1 tekijä'], ['Muuttosiivous toimistolle', 'Crew'], ['Tapahtumapaikan siivous', 'Crew']] },
  { k: 'Logistiikka', i: 'box', jobs: [['30 000 ruuvin lajittelu', 'Crew'], ['Varaston inventointi', 'Crew'], ['Palautusten käsittely', '1 tekijä'], ['Kampanjan hyllytys', '1 tekijä'], ['Lähetysten pakkaus', '1 tekijä'], ['Toimistomuutto', 'Crew']] },
  { k: 'Tapahtumat', i: 'calendar', jobs: [['Messuosaston pystytys', 'Crew'], ['Avajaisten avustajat', 'Crew'], ['Opastus seminaarissa', '1 tekijä'], ['Purku samana iltana', 'Crew'], ['Kahvitarjoilu', '1 tekijä'], ['Pop-up-myymälän avaus', 'Crew']] },
  { k: 'Web', i: 'monitor', jobs: [['Uudet kotisivut', 'Crew'], ['Verkkokaupan kassan selkeytys', '1 tekijä'], ['Laskeutumissivu kampanjalle', '1 tekijä'], ['Tuotekuvien vaihto verkkokauppaan', '1 tekijä'], ['Ajanvaraus sivuille', '1 tekijä'], ['Sivuston uudistus', 'Crew']] },
  { k: 'Some ja markkinointi', i: 'trend', jobs: [['Kuukauden somesisällöt', '1 tekijä'], ['Somemainoskampanja', '1 tekijä'], ['Lyhytvideot avajaisista', 'Crew'], ['Uutiskirje asiakkaille', '1 tekijä'], ['Markkinoinnin ulkoistus', 'Crew'], ['Myyjä soittamaan liidit', '1 tekijä']] },
  { k: 'Video ja kuva', i: 'camera', jobs: [['Yritysvideo', 'Crew'], ['Tuotekuvaus', '1 tekijä'], ['Henkilökuvat sivuille', '1 tekijä'], ['Tapahtuman kuvaus', '1 tekijä'], ['Rekryvideo', 'Crew'], ['Somevideot kuukaudeksi', 'Crew']] },
] as const;

/** Katso, mitä muut saavat tehtyä: välilehdet ja reunasta reunaan vierivät esimerkkityöt. */
function JobsRail() {
  const [t, setT] = useState(0);
  const tab = JOB_TABS[t];
  return <section id="tehdyt" className="at-jobsec" aria-labelledby="at-jobs-title">
    <div className="at-c">
      <h2 id="at-jobs-title" className="at-h2 at-ink" data-reveal>Katso, mitä Get to Workissa saadaan tehtyä</h2>
      <div className="at-tabs" role="tablist" aria-label="Työtyypit" data-reveal>
        {JOB_TABS.map((x, n) => <button key={x.k} type="button" role="tab" aria-selected={t === n}
          className={`at-tab${t === n ? ' is-on' : ''}`} onClick={() => setT(n)}><Icon n={x.i} />{x.k}</button>)}
      </div>
    </div>
    <div key={t} className="at-rail" role="tabpanel">
      {tab.jobs.map(([title, mode], n) => <div key={title} className="at-rcard" style={v('--i', n)}>
        <span className="at-rcard__k">{tab.k}</span>
        <b>{title}</b>
        <span className="at-rcard__f"><span className="at-rcard__tag">{mode}</span><span className="at-rcard__ex">Esimerkki</span></span>
      </div>)}
    </div>
    <div className="at-c"><a className="at-btn at-btn--pri" href={ORDER_HREF} data-reveal>Kerro tarpeesi ilmaiseksi</a></div>
  </section>;
}

/** Turva ja reiluus: kuva vasemmalla, kolme lupausta oikealla. */
function TrustOverview() {
  const items = [
    { i: 'euro', t: 'Maksu turvassa', d: 'Maksu vapautuu vasta, kun työ on kuitattu valmiiksi.' },
    { i: 'star', t: 'Varmennetut tekijät ja arviot', d: 'Valitse tekijä profiilin, aiempien töiden ja arvioiden perusteella.' },
    { i: 'shield', t: 'Reilu hinta ja vakuutus', d: 'Ei kilpailua halvimmasta, ja vastuuvakuutus kulkee mukana.' },
  ];
  return <section id="turva" className="at-c at-split at-trustov" aria-labelledby="at-trustov-title">
    <div className="at-media at-media--tall" data-reveal>
      <img className="at-media__img" src={`${IMG}/cover-writer.webp`} alt="Tekijä kirjaa työn tietoja muistiin." loading="lazy" />
      <Pill className="at-pill--soft at-pill--b1" icon="thumb" t="Työ kuitattu" s="2 min sitten" />
      <Pill className="at-pill--soft at-pill--b2" icon="euro" t="Maksu vapautettu" />
    </div>
    <div>
      <h2 id="at-trustov-title" className="at-h2 at-ink" data-reveal>Turvaa ja reiluutta molemmille</h2>
      <ul className="at-trust">
        {items.map((t, i) => <li key={t.t} data-reveal style={d(i)}>
          <span className="at-trust__i"><Icon n={t.i} /></span>
          <span><b>{t.t}</b><small>{t.d}</small></span>
        </li>)}
      </ul>
      <Go to={BUSINESS_PATH} className="at-btn at-btn--pri at-btn--mt">Lue lisää yrityksille</Go>
    </div>
  </section>;
}

const CREW_CARDS = [
  { k: 'Strawberry Crew', spec: 'Siivous', img: 'workspace', pos: '50% 40%', faces: ['c04-vaalea', 'c06-luumu', 'c05-punakihara'], skills: ['Toimitilasiivous', 'Rakennussiivous', 'Ikkunat'] },
  { k: 'Boxer Crew', spec: 'Logistiikka', img: 'moment-doorway', pos: '50% 30%', faces: ['c07-pipo', 'c05-punakihara', 'c04-vaalea'], skills: ['Inventointi', 'Keräily', 'Muutot'] },
  { k: 'Shutter Crew', spec: 'Video ja kuva', img: 'cover-table', pos: '50% 35%', faces: ['c06-luumu', 'c02-lasit', 'c08-pinkki'], skills: ['Yritysvideot', 'Tuotekuvaus', 'Some'] },
  { k: 'Pixel Crew', spec: 'Web', img: 'moment-sketch', pos: '60% 30%', faces: ['c02-lasit', 'c08-pinkki', 'c04-vaalea'], skills: ['Kotisivut', 'Verkkokaupat', 'Myynti'] },
  { k: 'Confetti Crew', spec: 'Tapahtumat', img: 'scene-camera', pos: '60% 30%', faces: ['c08-pinkki', 'c07-pipo', 'c06-luumu'], skills: ['Messut', 'Opastus', 'Tarjoilu'] },
];

/** Sininen tekijäosio ja Crew-kortit vierivänä rivinä (Airtaskerin "Be your own boss" -osion paikalla). */
function EarnBand() {
  return <section id="tienaa" className="at-earn" aria-labelledby="at-earn-title">
    <div className="at-c at-split">
      <div>
        <h2 id="at-earn-title" className="at-h2" data-reveal>Ala tienata Get to Workissa</h2>
        <p className="at-lead at-lead--on-blue" data-reveal>Osaatko kuvata, siivota, myydä tai tehdä verkkosivuja? Aloita yksittäisistä tehtävistä ja kasva Crew'n jäseneksi.</p>
        <ul className="at-ticks" data-reveal>
          {['Ala tienata heti, ilman omaa yritystä', 'Me hoidetaan paperit', 'Reilun hinnan pohja', 'Tutut tiimit, jotka tuntuvat työpaikalta'].map(p => <li key={p}><Check />{p}</li>)}
        </ul>
        <Go to={WORKERS_PATH} className="at-btn at-btn--white">Tekijöille <span aria-hidden="true">→</span></Go>
      </div>
      <div className="at-media" data-reveal>
        <img className="at-media__img" src={`${IMG}/scene-camera.webp`} alt="Get to Workin tekijä valmistelee työtä." loading="lazy" />
        <Float className="at-float--tr" k="Maksu vastaanotettu" v="Tuotekuvaus" big="420 €" />
        <Pill className="at-pill--lime at-pill--ml" icon="bell" t="Uusi Crew-keikka!" />
      </div>
    </div>
    <div className="at-c">
      <h3 className="at-h3" data-reveal>Hyvät tiimit syntyvät tehdystä työstä</h3>
      <p className="at-lead at-lead--on-blue" data-reveal>Kun ihmiset onnistuvat yhdessä, heistä tulee Crew, jonka asiakas voi tilata uudelleen. Kortit ovat esimerkkejä.</p>
    </div>
    <div className="at-crail">
      {CREW_CARDS.map(c => <div key={c.k} className="at-ccard">
        <span className="at-ccard__img"><img src={`${IMG}/${c.img}.webp`} alt="" loading="lazy" style={{ objectPosition: c.pos }} /></span>
        <div className="at-ccard__body">
          <p className="at-ccard__name" lang="en">{c.k}</p>
          <p className="at-ccard__spec">{c.spec} · esimerkki</p>
          <div className="at-ccard__faces" aria-hidden="true">{c.faces.map(f => <Face key={f} c={f} />)}</div>
          <p className="at-ccard__k">Osaaminen</p>
          <div className="at-ccard__skills">{c.skills.map(s => <span key={s}>{s}</span>)}</div>
        </div>
      </div>)}
    </div>
  </section>;
}

/** Visio kolmena tarinakorttina (Airtaskerin artikkelirivin paikalla). */
function Stories() {
  const items = [
    { img: 'storefront', t: 'Kerro ongelma. Saat ratkaisun.', d: 'Et tilaa ihmisiä, tilaat ratkaisun. Tekoäly tekee suunnitelman, me kokoamme tekijät.', to: BUSINESS_PATH, l: 'Yrityksille' },
    { img: 'workspace', t: 'Ei tehdä mitään yksin', d: 'Hyvä työ on ryhmätyötä. Jokainen projekti jättää jälkeensä porukan.', to: WORKERS_PATH, l: 'Crewit' },
    { img: 'street', t: 'Enemmän kuin keikkojen välitys', d: 'Väliporras omaan palveluun: me varmistamme laadun ja tuomme näkyvyyden.', to: WORKERS_PATH, l: 'Tekijöille' },
  ];
  return <section id="visio" className="at-c at-stories" aria-labelledby="at-stories-title">
    <h2 id="at-stories-title" className="at-h2 at-ink" data-reveal>Get to Workin visio</h2>
    <div className="at-stories__grid">
      {items.map((s, n) => <Go key={s.t} to={s.to} className="at-story">
        <span className="at-story__img" style={d(n)}><img src={`${IMG}/${s.img}.webp`} alt="" loading="lazy" /></span>
        <b>{s.t}</b><small>{s.d}</small><span className="at-story__l">{s.l} <span aria-hidden="true">→</span></span>
      </Go>)}
    </div>
  </section>;
}

/** Kaksi polkua (Airtaskerin kategorialaatikon paikalla). */
function Paths() {
  return <section className="at-c at-paths-wrap" aria-labelledby="at-paths-title">
    <div className="at-paths" data-reveal>
      <div className="at-paths__intro">
        <img src={`${IMG}/c07-pipo.webp`} alt="" loading="lazy" />
        <h2 id="at-paths-title" className="at-paths__t">Valitse polkusi</h2>
        <p>Get to Work palvelee yhtä hyvin töiden teettäjiä kuin tekijöitä.</p>
      </div>
      <div className="at-paths__col">
        <Go to={BUSINESS_PATH} className="at-paths__h">Yrityksille <span aria-hidden="true">→</span></Go>
        <ul><li>Kerro ongelma, saat ratkaisun</li><li>Tehtävä, Crew tai PRO</li><li>Eteneminen livenä</li><li>Reilut säännöt ja maksusuoja</li></ul>
      </div>
      <div className="at-paths__col">
        <Go to={WORKERS_PATH} className="at-paths__h">Tekijöille <span aria-hidden="true">→</span></Go>
        <ul><li>Ala tienata heti</li><li>Me hoidetaan paperit</li><li>Crewit ja yhteisö</li><li>Polku Crew Leaderiksi</li></ul>
      </div>
    </div>
  </section>;
}

// --- Miksi (sininen osio): ongelma kääntyy ratkaisuksi ------------------------------------

const FIXES = [
  ['Et tiedä, mitä tarvitset', 'Tekoäly selvittää tarpeen ja tekee suunnitelman: mitä tehdään ja missä järjestyksessä'],
  ['Tilaat tekijän, et lopputulosta', 'Tilaat ratkaisun, ja me vastaamme siitä, että se toteutuu'],
  ['Epävarmuus tekijän ammattitaidosta', 'Varmennettu osaaminen ja tehtäväkohtaiset pätevyysvaatimukset'],
  ['Vaihtuva henkilöstö', 'Pysyvät tiimit ja tutut tekijät'],
  ['Epätasainen työn laatu', 'Yhteiset standardit, koulutus ja laadunvalvonta'],
  ['Epäselvä hinnoittelu', 'Läpinäkyvä ehdotus ennen työn aloittamista'],
  ['Hidas tilaaminen', 'Tekoälyavusteinen tilaus, joka etenee keskustelemalla'],
  ['Asiakas joutuu johtamaan tekijöitä', 'Get to Work PRO vastaa työnjohdosta'],
  ['Tekijä ei saavu paikalle', 'Varahenkilöt ja keskitetty resurssienhallinta'],
  ['Epäselvä vastuu ongelmatilanteissa', 'Yksi vastuullinen sopimuskumppani PRO-palvelussa'],
  ['Heikko sitoutuminen', 'Oma työyhteisö, kulttuuri ja uramahdollisuudet'],
  ['Kokemattoman vaikea päästä töihin', 'Aloitus kokeneiden ammattilaisten rinnalla'],
] as const;

function Fixes() {
  const [ref, on] = useVisible<HTMLDivElement>(0.4);
  const [i, pick] = useCycle(FIXES.length, 3200, on);
  return <div ref={ref} className="at-fix" data-reveal>
    <div className="at-fix__list" role="group" aria-label="Ongelmat">
      {FIXES.map(([p], n) => <button key={p} type="button" aria-pressed={n === i}
        className={`at-fix__btn${n === i ? ' is-on' : ''}`} onClick={() => pick(n)}>
        <span className="at-fix__n">{String(n + 1).padStart(2, '0')}</span>{p}
      </button>)}
    </div>
    <div className="at-fix__card" aria-live="polite">
      <div key={i} className="at-fix__in">
        <p className="at-fix__k">Ongelma</p>
        <p className="at-fix__p">{FIXES[i][0]}</p>
        <span className="at-fix__arrow" aria-hidden="true"><Icon n="arrow" /></span>
        <p className="at-fix__k at-fix__k--blue">Tavoitteemme</p>
        <p className="at-fix__s">{FIXES[i][1]}</p>
      </div>
      <span className="at-fix__bar" aria-hidden="true"><span key={i} /></span>
    </div>
  </div>;
}

function Why() {
  return <section id="miksi" className="at-band at-band--blue" aria-labelledby="at-why-title">
    <div className="at-wrap at-split">
      <div>
        <h2 id="at-why-title" className="at-h2" data-reveal>Työtä on. Tekijöitä on. Ne eivät vain löydä toisiaan.</h2>
        <p className="at-lead at-lead--on-blue" data-reveal>Yrityksillä on töitä, joihin omat kädet eivät riitä. Keikka-alustalla tekijä jää yksin, henkilöstöfirma myy tunteja ja urakoitsija on hidas. Samaan aikaan moni osaava ihminen haluaisi töihin, mutta ovi ei aukea.</p>
        <p className="at-lead at-lead--on-blue at-strong" data-reveal>Get to Work yhdistää keikka-alustan helppouden, henkilöstöpalvelun poolin ja urakoitsijan vastuun.</p>
      </div>
      <div className="at-media" data-reveal>
        <img className="at-media__img" src={`${IMG}/workspace.webp`} alt="Get to Workin tekijöitä saman pöydän ääressä." loading="lazy" />
        <Float className="at-float--tr" k="Uusi ehdotus" v="Varaston järjestely" big="2 pv" />
        <Pill className="at-pill--lime at-pill--ml" icon="bell" t="Uusi tarve saapui!" />
      </div>
    </div>
    <div className="at-wrap">
      <h3 className="at-h3" data-reveal>Tätä ratkaisemme</h3>
      <Fixes />
    </div>
  </section>;
}

// --- Mitä teemme: mikä Get to Work on ja kaksi palvelumallia --------------------------------

const PILLARS = [
  { i: 'send', t: 'Helppo kuin keikka-alusta', d: 'Kerro tarve, tekoäly hoitaa loput. Tekijälle yhtä helppo tapa alkaa tienata.' },
  { i: 'users', t: 'Pooli kuin henkilöstöpalvelu', d: 'Osaajat yrityksistä, henkilöstöpalveluista ja freelancereista samassa joukossa.' },
  { i: 'ok', t: 'Vastuu kuin urakoitsijalla', d: 'Kiinteä hinta, eteneminen livenä ja homma hoidetaan loppuun.' },
];

type Maker = { role: string; also?: string; d: string; img: string; pos?: string };
/** Osaajat, joiden palvelut ovat tilattavissa nyt. Lyhyt rooli ja pieni selitys, kuten Airtaskerin listassa. */
const PROS: Maker[] = [
  { role: 'Siivouksen ammattilainen', also: 'Tapahtuma-avustaja', d: 'Toimitilat, rakennus- ja muuttosiivous', img: 'c06-luumu' },
  { role: 'Verkkosuunnittelija', also: 'Myyjä', d: 'Kotisivut ja verkkokaupat, jotka myyvät', img: 'c02-lasit' },
  { role: 'Joustava tekijä', d: 'Lisäkädet ruuhkiin ja poissaoloihin', img: 'c04-vaalea' },
  { role: 'Somesisältöjen tekijä', also: 'Asiakaspalvelija', d: 'Postaukset, lyhytvideot ja yhteisö', img: 'c05-punakihara' },
  { role: 'Logistiikan osaaja', also: 'Kuljettaja', d: 'Inventaariot, keräily ja palautukset', img: 'c07-pipo' },
  { role: 'Markkinoinnin asiantuntija', d: 'Kampanjat ja somemainonta', img: 'moment-sketch', pos: '70% 30%' },
  { role: 'Tapahtuma-avustaja', also: 'Kokki', d: 'Messut, opastus, pystytys ja purku', img: 'c08-pinkki' },
  { role: 'Kuvaaja', also: 'Ikkunanpesijä', d: 'Yritysvideot ja tuotekuvat', img: 'cover-table', pos: '50% 35%' },
  { role: 'Muuttoavustaja', also: 'Kuljettaja', d: 'Muutot, kuljetukset ja kuriirityöt', img: 'moment-doorway', pos: '78% 22%' },
  { role: 'Graafinen suunnittelija', also: 'Videoeditoija', d: 'Logot, ilme ja painotuotteet', img: 'cover-writer', pos: '40% 25%' },
  { role: 'Ikkunanpesijä', d: 'Ikkunat ja lasipinnat', img: 'c07-pipo' },
  { role: 'Sisällöntuottaja', d: 'Tekstit, blogit ja uutiskirjeet', img: 'cover-newcomer', pos: '50% 15%' },
  { role: 'Myyjä', d: 'Liidit, myynti ja asiakastapaamiset', img: 'moment-doorway', pos: '28% 22%' },
  { role: 'Videoeditoija', d: 'Leikkaus ja somevideot', img: 'scene-camera', pos: '72% 30%' },
  { role: 'Asiakaspalvelija', d: 'Puhelin, chat ja sähköposti', img: 'c08-pinkki' },
  { role: 'Projektipäällikkö', also: 'Myyjä', d: 'Projektit alusta loppuun', img: 'c02-lasit' },
  { role: 'Tekoälyasiantuntija', d: 'Tekoälyratkaisut ja automaatiot', img: 'workspace', pos: '50% 30%' },
  { role: 'IT-tukihenkilö', d: 'Laitteet, ohjelmistot ja käyttäjätuki', img: 'c04-vaalea' },
];
const orderHref = (item: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(`Työtilaus: ${item}`)}`;

function ProCard({ p, hidden }: { p: Maker; hidden?: boolean }) {
  return <a className="at-proc" href={orderHref(p.also ? `${p.role} / ${p.also}` : p.role)} tabIndex={hidden ? -1 : undefined}>
    <span className="at-proc__img"><img src={`${IMG}/${p.img}.webp`} alt="" loading="lazy" style={p.pos ? { objectPosition: p.pos, height: '100%' } : undefined} /></span>
    <span className="at-proc__t"><b>{p.role}{p.also && <span className="at-proc__also"> · {p.also}</span>}</b><small>{p.d}</small></span>
  </a>;
}

/** Osaajat liukuvat hitaasti ylöspäin rajatun laatikon sisällä (Airtaskerin tapaan); hiiri tai kosketus pysäyttää. */
function Pros() {
  return <div className="at-marq" data-reveal>
    <div className="at-marq__track" style={v('--n', PROS.length)}>
      <ul className="at-marq__list">{PROS.map(p => <li key={p.role}><ProCard p={p} /></li>)}</ul>
      <ul className="at-marq__list" aria-hidden="true">{PROS.map(p => <li key={p.role}><ProCard p={p} hidden /></li>)}</ul>
    </div>
  </div>;
}

function WhatWeDo() {
  return <section id="mita-teemme" className="at-band" aria-labelledby="at-what-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal>Mikä Get to Work on</p>
      <h2 id="at-what-title" className="at-h2 at-ink" data-reveal>Kerro ongelma. Saat ratkaisun.</h2>
      <p className="at-lead" data-reveal>Get to Work on tekoälyavusteinen palveluyritys. Sinun ei tarvitse tietää, mitä tarvitset. Kerro, mitä haluat saada ratkaistuksi, niin tekoäly laatii sinulle suunnitelman: mitä kannattaa tehdä ja missä järjestyksessä. Me tuomme siihen ammattilaiset, työkalut ja tekijät ja pidämme huolen, että asiat toteutuvat sovitusti.</p>
      <p className="at-big" data-reveal>Et tilaa ihmisiä. <span>Tilaat ratkaisun.</span></p>

      <div className="at-sol">
        {PILLARS.map((s, n) => <div key={s.t} className="at-sol__card" data-reveal style={d(n)}>
          <span className="at-sol__i"><Icon n={s.i} /></span>
          <b>{s.t}</b><small>{s.d}</small>
        </div>)}
      </div>
      <p className="at-note" data-reveal><b>Ei tehdä mitään yksin.</b> Pieni tarve saa yhden tekijän, isompi kokonaisen Crew'n. Hyvät tiimit pysyvät koossa, ja ne voi tilata uudelleen.</p>

      <div className="at-people">
        <div>
          <h3 className="at-h3 at-ink" data-reveal>Nämä ihmiset saavat sen tehtyä</h3>
          <p className="at-lead" data-reveal>Meillä ihmiset ovat lahjakkaita, ja moni osaa enemmän kuin yhden asian: kuvaaja voi pestä ikkunat ja verkkosuunnittelija olla loistava myyjä. Valitse osaaja suoraan, tai kerro ongelmasi, niin kokoamme siihen oikeat ihmiset.</p>
          <a className="at-btn at-btn--pri at-people__btn" href={ORDER_HREF} data-reveal>Kerro ongelmasi</a>
          <p className="at-small" data-reveal>Kuvitetut esimerkkiprofiilit. Uusia osaajia tulee koko ajan.</p>
        </div>
        <Pros />
      </div>
    </div>
  </section>;
}

// --- Näin se toimii: tekoälyavustaja ja työn vaativuus -------------------------------------

const STEPS = [
  { t: 'Kerro tarve', d: 'Puhu tai kirjoita omin sanoin. Sinun ei tarvitse tietää, mitä tarvitset. Kertominen on maksutonta.' },
  { t: 'Tekoäly analysoi ja pilkkoo', d: 'Se kysyy tarkennukset, katsoo kuvat ja pilkkoo työn tehtäviksi ja vuoroiksi.' },
  { t: 'Yksi tekijä tai Crew', d: 'Pieni tarve menee tehtävälistalle, josta tekijät tarjoavat. Isompi kokonaisuus saa oman Crew\'n.' },
  { t: 'Toteutus livenä', d: 'Näet, kuka on paikalla ja mitä on tehty. Maksu vapautuu, kun työ on kuitattu.' },
];

type Msg = { me?: boolean; t?: string; photo?: string };
type Chat = {
  chip: string; msgs: Msg[]; level: string;
  todo?: string[];
  plan: [string, string][];
  edit: [string, string];
  patch?: [string, string];
  ok?: string;
};

const CHATS: Chat[] = [
  {
    chip: 'Myynti ei kulje', level: 'Professional',
    msgs: [
      { me: true, t: 'Verkkokauppamme ei myy, vaikka kävijöitä on.' },
      { t: 'Kerrotko, mitä myytte ja mistä kävijät tulevat?' },
      { me: true, t: 'Sisustustuotteita. Kävijät tulevat lähinnä Instagramista.' },
      { t: 'Lähetätkö kuvakaappauksen tuotesivusta?' },
      { me: true, photo: 'tuotesivu.png' },
      { t: 'Kiitos! Kävijöitä tulee, mutta ostopolku katkeaa. Tarvitset tätä:' },
    ],
    todo: ['Tuotesivujen ja kassan selkeytys', 'Uudet tuotekuvat ja lyhytvideot', 'Somemainonta oikeille ostajille', 'Seuranta: mikä tuo myyntiä'],
    plan: [['Tekijät', 'Web Crew, Media Crew ja Marketing Crew'], ['Työkalut', 'Analytiikka ja mainostyökalut sisältyvät'], ['Aikataulu', 'Valmis 4 viikossa'], ['Hinta', '3 900 € + alv, kiinteä']],
    edit: ['Voisiko aloittaa somemainonnasta?', 'Onnistuu. Siirsin mainonnan ensimmäiseksi, ja muut vaiheet seuraavat perässä.'],
    patch: ['Aikataulu', 'Mainonta heti, muut 4 viikossa'],
  },
  {
    chip: 'Varasto', level: 'Standard',
    msgs: [
      { me: true, t: 'Varasto pitäisi järjestää ja inventoida ennen joulusesonkia.' },
      { t: 'Selvä! Kuinka iso varasto on, ja onko tavaroilla jo paikkajärjestys?' },
      { me: true, t: 'Noin 800 m². Hyllyt on, mutta järjestys puuttuu.' },
      { t: 'Lähetätkö kuvan hyllyistä? Niin arvioin työmäärän tarkemmin.' },
      { me: true, photo: 'varasto.jpg' },
      { t: 'Kiitos! Tässä suunnitelma:' },
    ],
    todo: ['Hyllypaikkojen suunnittelu', 'Järjestely ja merkinnät', 'Inventointi ja saldot ajan tasalle'],
    plan: [['Tekijät', 'Logistics Crew: 3 tekijää ja Crew Leader'], ['Aikataulu', 'Tiistai ja keskiviikko ensi viikolla'], ['Lopputulos', 'Selkeä paikkajärjestys ja oikeat saldot'], ['Hinta', '1 480 € + alv, kiinteä']],
    edit: ['Voisiko aloittaa jo maanantaina?', 'Onnistuu. Päivitin aikataulun maanantaille ja tiistaille, hinta pysyy samana.'],
    patch: ['Aikataulu', 'Maanantai ja tiistai ensi viikolla'],
  },
  {
    chip: 'Ulkoistus', level: 'Complex',
    msgs: [
      { me: true, t: 'Haluamme ulkoistaa koko markkinoinnin. Oma aika ei riitä.' },
      { t: 'Mitä markkinointi nyt sisältää, ja mikä on tärkein tavoite?' },
      { me: true, t: 'Some, uutiskirje ja kotisivut. Tavoite on lisää tarjouspyyntöjä.' },
      { t: 'Selvä. Tämä on PRO-kokonaisuus: laadin tarjouksen, ja asiantuntijamme jatkaa siitä.' },
      { t: 'Tässä alustava suunnitelma:' },
    ],
    todo: ['Nykytilan läpikäynti ja tavoitteet', 'Kuukausittainen sisältö- ja mainossuunnitelma', 'Kotisivuille selkeä tarjouspyyntöpolku', 'Raportti tuloksista joka kuukausi'],
    plan: [['Malli', 'Get to Work PRO: vastaamme lopputuloksesta'], ['Laajuus', 'Some, uutiskirje ja kotisivut'], ['Tekijät', 'Marketing Crew ja vastuullinen asiantuntija'], ['Hinta', 'Kuukausihinta tarkentuu tapaamisessa']],
    edit: ['Uutiskirje voi jäädä pois.', 'Selvä, poistin uutiskirjeen suunnitelmasta.'],
    patch: ['Laajuus', 'Some ja kotisivut'],
    ok: 'Kiitos! Asiantuntijamme näkee suunnitelman ja on yhteydessä seuraavana arkipäivänä.',
  },
];

type Choice = '' | 'ok' | 'edit' | 'no';

/** Esitys: tarve, tarkentavat kysymykset, kuva ja ehdotus, jonka voi hyväksyä, muuttaa tai hylätä. */
function ChatDemo() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [ex, setEx] = useState(0);
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [plan, setPlan] = useState(false);
  const [choice, setChoice] = useState<Choice>('');
  const chat = CHATS[ex];

  useEffect(() => {
    if (!inView) return;
    setChoice('');
    if (reduced()) { setShown(chat.msgs.length); setPlan(true); setTyping(false); return; }
    setShown(0); setPlan(false); setTyping(false);
    const timers: number[] = [];
    let t = 500;
    chat.msgs.forEach((m, k) => {
      if (m.me) { timers.push(window.setTimeout(() => setShown(k + 1), t)); t += m.photo ? 1300 : 1000; }
      else {
        timers.push(window.setTimeout(() => setTyping(true), t));
        t += 900;
        timers.push(window.setTimeout(() => { setTyping(false); setShown(k + 1); }, t));
        t += 1100;
      }
    });
    timers.push(window.setTimeout(() => setPlan(true), t));
    timers.push(window.setTimeout(() => {
      if (!touched.current) { setEx(e => (e + 1) % CHATS.length); setRun(r => r + 1); }
    }, t + 7000));
    return () => timers.forEach(x => window.clearTimeout(x));
  }, [inView, ex, run, chat]);

  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown, typing, plan, choice]);

  const choose = (i: number) => { touched.current = true; setEx(i); setRun(r => r + 1); };
  const answer = (c: Choice) => { touched.current = true; setChoice(c); };

  return <div ref={ref} className="at-chat" data-reveal>
    <div className="at-chat__head">
      <span className="at-chat__dot" aria-hidden="true" />
      <b>Get to Work -avustaja</b>
      <span className="at-chat__tag">Esimerkki</span>
    </div>
    <div ref={box} className="at-chat__body" aria-label="Esimerkkikeskustelu">
      {chat.msgs.slice(0, shown).map((m, k) => <div key={`${run}-${k}`} className={`at-msg${m.me ? ' at-msg--me' : ''}`}>
        {m.photo
          ? <span className="at-msg__photo"><Icon n="camera" /><span>{m.photo}</span></span>
          : m.t}
      </div>)}
      {typing && <div className="at-msg at-msg--typing" aria-hidden="true"><i /><i /><i /></div>}
      {plan && <div key={`p-${run}`} className="at-offer">
        <div className="at-offer__head"><b>Suunnitelma</b><span className={`at-lvl at-lvl--${chat.level.toLowerCase()}`} lang="en">{chat.level}</span></div>
        {chat.todo && <ol className="at-offer__todo">{chat.todo.map((t, n) => <li key={t} style={v('--i', n)}>{t}</li>)}</ol>}
        <dl>{chat.plan.map(([k, val], n) => <div key={k} style={v('--i', n)}><dt>{k}</dt><dd>{choice === 'edit' && chat.patch?.[0] === k ? <span className="at-offer__new">{chat.patch[1]}</span> : val}</dd></div>)}</dl>
        <div className="at-offer__btns">
          <button type="button" className="at-ob at-ob--ok" disabled={!!choice} onClick={() => answer('ok')}>Hyväksy</button>
          <button type="button" className="at-ob" disabled={!!choice} onClick={() => answer('edit')}>Pyydä muutoksia</button>
          <button type="button" className="at-ob at-ob--no" disabled={!!choice} onClick={() => answer('no')}>Hylkää</button>
        </div>
      </div>}
      {choice === 'ok' && <div className="at-msg">{chat.ok ?? 'Vahvistettu! Työ alkaa sovitusti, ja Crew Leader on yhteydessä ennen aloitusta.'} <span className="at-msg__done"><Check /> {chat.ok ? 'Tarjous hyväksytty' : 'Työ tilattu'}</span></div>}
      {choice === 'edit' && <><div className="at-msg at-msg--me">{chat.edit[0]}</div><div className="at-msg at-msg--late">{chat.edit[1]}</div></>}
      {choice === 'no' && <div className="at-msg">Selvä, ehdotus hylätty. Mitään ei veloiteta, ja voit palata asiaan milloin vain.</div>}
    </div>
    <div className="at-chat__input" aria-hidden="true">
      <span>Kirjoita tai puhu…</span>
      <Icon n="mic" /><span className="at-chat__send"><Icon n="send" /></span>
    </div>
    <div className="co-prompt__chips at-chat__chips" role="group" aria-label="Esimerkkitarpeet">
      {CHATS.map((c, i) => <button key={c.chip} type="button" className={`co-chip${i === ex ? ' is-on' : ''}`} aria-pressed={i === ex} onClick={() => choose(i)}>{c.chip}</button>)}
    </div>
    <p className="at-chat__src">Esimerkkikeskustelu. Hinnat ja aikataulut ovat havainnollistavia.</p>
  </div>;
}

const LEVELS = [
  { k: 'Tehtävä', fill: 1, d: 'Yksi tekijä nopeasti. Tekijät tarjoavat, sinä valitset.', ex: 'Tekijä kolmeksi tunniksi varastolle, kuvaaja tapahtumaan', who: [['c07-pipo', 'Tekijä']] },
  { k: 'Crew', fill: 2, d: 'Kokonainen tiimi isompaan työhön. Me kokoamme sen puolestasi.', ex: 'Ruuvivaraston lajittelu, toimistomuutto, messut', who: [['c06-luumu', 'Crew Leader'], ['c04-vaalea', 'Tekijä'], ['c08-pinkki', 'Tekijä']] },
  { k: 'PRO', fill: 3, d: 'Jatkuva yhteistyö, jossa olemme mukana suunnittelusta laatuun.', ex: 'Useampi Crew, oma vastuuhenkilö ja kuukausiraportti', who: [['c02-lasit', 'Vastuuhenkilö'], ['c05-punakihara', 'Crew'], ['c07-pipo', 'Crew']] },
] as const;

function Levels() {
  const [ref, on] = useVisible<HTMLDivElement>(0.4);
  const [i, pick] = useCycle(LEVELS.length, 4200, on);
  const l = LEVELS[i];
  return <div ref={ref} className="at-levels" data-reveal>
    <div className="at-levels__tabs" role="tablist" aria-label="Tilaustavat">
      {LEVELS.map((x, n) => <button key={x.k} type="button" role="tab" aria-selected={i === n}
        className={`at-levels__tab${i === n ? ' is-on' : ''}`} onClick={() => pick(n)}>
        <span className="at-levels__meter" aria-hidden="true">{[1, 2, 3].map(s => <i key={s} className={s <= x.fill ? 'is-f' : ''} />)}</span>
        {x.k}
      </button>)}
    </div>
    <div key={i} className="at-levels__panel" role="tabpanel">
      <div>
        <p className="at-levels__d">{l.d}</p>
        <p className="at-levels__ex"><span>Esimerkiksi</span>{l.ex}</p>
      </div>
      <div className="at-levels__who">
        <span className="at-levels__k">Kuka tekee</span>
        <div className="at-levels__faces">
          {l.who.map(([c, r], n) => <span key={`${c}-${n}`} className="at-levels__face" style={v('--i', n)}><Face c={c} /><small>{r}</small></span>)}
        </div>
      </div>
    </div>
  </div>;
}

function HowItWorks() {
  return <section id="nain-se-toimii" className="at-band at-band--tint" aria-labelledby="at-how-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" lang="en" data-reveal>Get work done</p>
      <h2 id="at-how-title" className="at-h2 at-ink" lang="en" data-reveal>Prompt. Plan. Done.</h2>
      <div className="at-how">
        <div>
          <p className="at-lead" data-reveal>Get to Workin etuovi on tekoäly, jolle voit puhua. Se tekee tarpeestasi suunnitelman ja kokoaa siihen oikeat ihmiset.</p>
          <ol className="at-steps">
            {STEPS.map((s, i) => <li key={s.t} data-reveal style={d(i)}>
              <span className="at-steps__n">{i + 1}</span>
              <span><b>{s.t}</b><small>{s.d}</small></span>
            </li>)}
          </ol>
          <a className="at-btn at-btn--pri at-btn--block" href={ORDER_HREF} data-reveal>Kerro tarpeesi ilmaiseksi</a>
        </div>
        <ChatDemo />
      </div>
      <div className="at-guard" data-reveal>
        <span className="at-trust__i"><Icon n="shield" /></span>
        <p><b>Sisäinen pro-tiimi valvoo jokaista työtä.</b> Se tarkistaa tarjoukset, hyväksyy kokoonpanot ja auttaa läpiviennissä. Sitova tarjous lähtee vasta, kun tekijät ja hinta on varmistettu. Tekoälyavustajaa kehitetään parhaillaan, ja siihen asti tarpeesi lukee ihminen.</p>
      </div>

      <h3 className="at-h3 at-ink" data-reveal>Kolme tapaa saada työ tehtyä</h3>
      <Levels />
      <p className="at-note" data-reveal><b>Tekoäly ehdottaa, ihminen päättää.</b> Pro-tiimi hyväksyy aina, ketkä työhön valitaan, eikä kokematonta tekijää lähetetä yksin vaativaan työhön.</p>
    </div>
  </section>;
}

// --- Our Crews ---------------------------------------------------------------------------

const CREWS = [
  { k: 'Strawberry Crew', spec: 'Siivous', icon: 'drop', faces: ['c04-vaalea', 'c06-luumu', 'c05-punakihara'], jobs: ['Toimitilasiivous', 'Rakennussiivous', 'Ylläpitosiivous'] },
  { k: 'Boxer Crew', spec: 'Logistiikka', icon: 'box', faces: ['c07-pipo', 'c05-punakihara', 'c04-vaalea'], jobs: ['Varaston järjestely ja inventointi', 'Palautusten käsittely', 'Kampanjan hyllytys'] },
  { k: 'Confetti Crew', spec: 'Tapahtumat', icon: 'calendar', faces: ['c08-pinkki', 'c07-pipo', 'c06-luumu'], jobs: ['Messuosaston pystytys ja purku', 'Tapahtuma-avustajat', 'Opastus'] },
  { k: 'Pixel Crew', spec: 'Web', icon: 'monitor', faces: ['c02-lasit', 'c08-pinkki', 'c04-vaalea'], jobs: ['Kotisivut', 'Verkkokaupat', 'Laskeutumissivut'] },
  { k: 'Hype Crew', spec: 'Some', icon: 'sparkle', faces: ['c05-punakihara', 'c07-pipo', 'c02-lasit'], jobs: ['Somesisällöt', 'Lyhytvideot', 'Yhteisönhallinta'] },
  { k: 'Shutter Crew', spec: 'Video ja kuva', icon: 'camera', faces: ['c06-luumu', 'c02-lasit', 'c08-pinkki'], jobs: ['Yritysvideot', 'Tuotekuvaus', 'Tapahtumakuvaus'] },
  { k: 'Rocket Crew', spec: 'Markkinointi', icon: 'trend', faces: ['c04-vaalea', 'c06-luumu', 'c07-pipo'], jobs: ['Kampanjat', 'Somemainonta', 'Markkinoinnin ulkoistus'] },
];

const SUPPORT = ['Asiakashankinta', 'Teknologia', 'Hallinto', 'Koulutus', 'Laskutus', 'Laadunhallinta'];

function Crews() {
  const [ref, on] = useVisible<HTMLDivElement>(0.4);
  const [i, pick] = useCycle(CREWS.length, 3600, on);
  const c = CREWS[i];
  const [sRef, sIn] = useInView<HTMLDivElement>(0.5);
  return <section id="crews" className="at-band" aria-labelledby="at-crews-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal><span lang="en">Our Crews</span> · Kehitteillä</p>
      <h2 id="at-crews-title" className="at-h2 at-ink" data-reveal>Jokainen projekti jättää jälkeensä porukan.</h2>
      <p className="at-lead" data-reveal>Kun ihmiset tekevät projektin yhdessä, heistä syntyy Crew, ja tekoäly antaa sille nimen. Jos yhteistyö toimii, asiakas voi tilata saman porukan uudelleen. Usein tilattu Crew vakiintuu, ja sen vetäjäksi nousee se, joka saa parhaat arviot. Kenenkään ei tarvitse perustaa Crewiä etukäteen.</p>

      <div ref={ref} data-reveal>
        <div className="at-tabs" role="tablist" aria-label="Crewit">
          {CREWS.map((x, n) => <button key={x.k} type="button" role="tab" aria-selected={i === n}
            className={`at-tab${i === n ? ' is-on' : ''}`} onClick={() => pick(n)}>
            <Icon n={x.icon} />{x.spec}
          </button>)}
        </div>
        <div key={i} className="at-crew" role="tabpanel">
          <div className="at-crew__faces" aria-hidden="true">
            {c.faces.map(f => <Face key={f} c={f} className="at-crew__face" />)}
            <span className="at-crew__plus">+</span>
          </div>
          <div>
            <p className="at-crew__tag">{c.spec} · esimerkki</p>
            <p className="at-crew__name" lang="en">{c.k}</p>
            <div className="at-crew__jobs">{c.jobs.map((j, n) => <span key={j} style={v('--i', n)}>{j}</span>)}</div>
          </div>
          <div className="at-crew__meta">
            <span><Icon n="users" />Syntyi yhteisestä projektista</span>
            <span><Icon n="star" />Tilattavissa uudelleen</span>
          </div>
        </div>
      </div>
      <p className="at-note" data-reveal>Crewit ovat kehitteillä, ja kortit ovat esimerkkejä.</p>

      <div className="at-tiles">
        <div ref={sRef} className={`at-tile at-tile--wide${sIn ? ' is-in' : ''}`} data-reveal>
          <p className="at-tile__k">Me hoidamme loput</p>
          <p className="at-tile__t">Tiimit keskittyvät työhön. Get to Work tarjoaa kaiken muun.</p>
          <div className="at-tile__chips">{SUPPORT.map((s, n) => <span key={s} style={v('--i', n)}><Check />{s}</span>)}</div>
        </div>
        <div className="at-tile" data-reveal style={d(1)}>
          <p className="at-tile__k">Esimerkiksi: Snow Crew</p>
          <p className="at-tile__t">Kolme lukiolaista perustaa oman lumijengin ja hoitaa talven pihat omalla nimellään.</p>
        </div>
        <div className="at-tile at-tile--blue" data-reveal style={d(2)}>
          <p className="at-tile__k">Esimerkiksi: palkanlaskija</p>
          <p className="at-tile__t">Ison yrityksen palkanlaskija tarjoaa päivän kuukaudessa palvelua pienelle yritykselle, jolla omaa ei ole.</p>
        </div>
      </div>
      <p className="at-note" data-reveal>Yritykset voivat tuoda pooliin omaa väkeään: henkilöstöpalvelut, freelancerit ja yritykset, joilla on vapaata osaamista. Työnantaja pysyy samana, ja Get to Work ohjaa työn. <a className="at-link" href={PARTNER_HREF}>Kumppaniksi <span aria-hidden="true">→</span></a></p>
    </div>
  </section>;
}

// --- Työntekijöille (sininen osio) ja urapolku ----------------------------------------------

const PERKS = [
  'Ala tienata heti, ilman omaa yritystä',
  'Me hoidetaan paperit: Y-tunnus, laskutuspalvelu tai työsuhde',
  'Reilun hinnan pohja: ei kilpailua halvimmasta',
  'Maksu turvassa ja vakuutus mukana',
  'Profiili näyttää kaikki taitosi, ei vain yhtä titteliä',
  'Tutut tiimit, joiden kanssa olet onnistunut',
  'Polku vastuuseen: Crew Leaderiksi asti',
];

const PATH = [
  { k: 'Rookie', d: 'Aloitat työelämässä ja opit kokeneempien tekijöiden rinnalla.', bars: [20, 25, 15] },
  { k: 'Crew Member', d: 'Perehdytetty tiimin jäsen, joka työskentelee itsenäisesti.', bars: [40, 45, 35] },
  { k: 'Professional', d: 'Oman alasi ammattilainen, jonka osaaminen on varmennettu.', bars: [60, 65, 55] },
  { k: 'Crew Leader', d: 'Vastaat tiimisi toiminnasta, työn laadusta ja uusien perehdyttämisestä.', bars: [80, 82, 80] },
  { k: 'Crew Manager', d: 'Johdat useita tiimejä tai omaa palveluliiketoiminnan osa-aluetta.', bars: [100, 100, 100] },
];

function CareerPath() {
  const [ref, on] = useVisible<HTMLDivElement>(0.4);
  const [i, pick] = useCycle(PATH.length, 2800, on);
  const p = PATH[i];
  return <div ref={ref} className="at-path" data-reveal>
    <div className="at-path__track" style={v('--p', i / (PATH.length - 1))}>
      <span className="at-path__line" aria-hidden="true"><span /></span>
      <span className="at-path__me" aria-hidden="true"><Face c="c07-pipo" /></span>
      {PATH.map((x, n) => <button key={x.k} type="button" aria-pressed={i === n} lang="en"
        className={`at-path__node${n <= i ? ' is-done' : ''}${n === i ? ' is-on' : ''}`} onClick={() => pick(n)}>
        <span className="at-path__dot" aria-hidden="true">{n + 1}</span>
        <span className="at-path__label">{x.k}</span>
      </button>)}
    </div>
    <div key={i} className="at-path__panel">
      <div>
        <p className="at-path__name" lang="en">{p.k}</p>
        <p className="at-path__d">{p.d}</p>
      </div>
      <div className="at-path__bars">
        {['Vastuu', 'Palkka', 'Vaikutus'].map((b, n) => <div key={b}>
          <span>{b}</span><span className="at-path__bar"><span style={{ ...v('--w', `${p.bars[n]}%`), ...v('--i', n) }} /></span>
        </div>)}
      </div>
    </div>
  </div>;
}

function Workers() {
  return <section id="tyontekijoille" className="at-band at-band--blue" aria-labelledby="at-workers-title">
    <div className="at-wrap at-split at-split--rev">
      <div className="at-media" data-reveal>
        <img className="at-media__img" src={`${IMG}/scene-camera.webp`} alt="Get to Workin tekijä valmistelee työtä kannettavan tietokoneen ääressä." loading="lazy" />
        <Float className="at-float--tr" k="Vuoro vahvistettu" v="Cleaning Crew" big="Ma 7.00" />
        <Pill className="at-pill--lime at-pill--br" icon="grad" t="Koulutus suoritettu!" />
      </div>
      <div>
        <p className="at-kicker" data-reveal><span lang="en">Better ways to get to work</span></p>
        <h2 id="at-workers-title" className="at-h2" data-reveal>Näin pääset alkuun.</h2>
        <p className="at-lead at-lead--on-blue" data-reveal>Aloitat yksittäisistä tehtävistä yhtä helposti kuin keikka-alustalla. Hyvät tekijät kutsutaan Creweihin, ja keikoista tulee yhteisö, joka tuntuu työpaikalta.</p>
        <ul className="at-ticks" data-reveal>
          {PERKS.map(p => <li key={p}><Check />{p}</li>)}
        </ul>
        <p className="at-lead at-lead--on-blue" data-reveal>Kokoamme parhaillaan ensimmäisiä tekijöitä ja Crewejä, myös kokeneita ammattilaisia. Jätä yhteystietosi, niin kerromme, kun pääset mukaan.</p>
        <a className="at-btn at-btn--white" href={WORK_HREF} data-reveal>Ilmoittaudu tekijäksi <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <div className="at-wrap">
      <h3 className="at-h3" data-reveal>Urapolku: Rookiesta Crew Manageriksi</h3>
      <p className="at-lead at-lead--on-blue" data-reveal>Eteneminen näkyy palkassa, vastuussa ja vaikutusmahdollisuuksissa.</p>
      <CareerPath />
    </div>
  </section>;
}

// --- Laatu ja luottamus ------------------------------------------------------------------------

const TRUST = [
  { i: 'euro', t: 'Reilun hinnan pohja', d: 'Tarjous ei voi alittaa alan palkkatasoon perustuvaa minimiä.' },
  { i: 'doc', t: 'Maksu turvassa', d: 'Maksu varataan ennen aloitusta ja vapautuu, kun työ on kuitattu.' },
  { i: 'shield', t: 'Vakuutus mukana', d: 'Vastuuvakuutus kattaa työn aikana sattuvat vahingot.' },
  { i: 'star', t: 'Varmennettu profiili', d: 'Henkilöllisyys, kortit ja pätevyydet tarkistetaan, ja arviot näkyvät.' },
  { i: 'users', t: 'Ihminen päättää', d: 'Tekoäly ehdottaa, mutta pro-tiimi hyväksyy, ketkä työhön valitaan.' },
  { i: 'ok', t: 'Lupaus pidetään', d: 'Emme lupaa töitä, hintoja tai aikatauluja, joita emme pysty toteuttamaan.' },
];

const SKILLS = [['Rakennussiivous', 92], ['Ylläpitosiivous', 80], ['Perehdyttäminen', 64]] as const;

function Profile() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return <div ref={ref} className={`at-profile${inView ? ' is-in' : ''}`} data-reveal>
    <img className="at-profile__img" src={`${IMG}/cover-newcomer.webp`} alt="" loading="lazy" />
    <div>
      <p className="at-profile__tag">Kehitteillä · osaamisprofiili</p>
      <p className="at-profile__name">Aino K.</p>
      <p className="at-profile__spec"><span lang="en">Professional · Cleaning Crew</span></p>
      <div className="at-skills">
        {SKILLS.map(([s, w], n) => <div key={s}><span>{s}</span><span className="at-skills__bar"><span style={{ ...v('--w', `${w}%`), ...v('--i', n) }} /></span></div>)}
      </div>
      <div className="at-badges">
        {['Työturvallisuuskortti', 'Hygieniapassi', 'Puhtausalan tutkinto'].map((b, n) => <span key={b} style={v('--i', n)}><Check />{b}</span>)}
      </div>
      <p className="at-profile__note">Jokaisella tekijällä on digitaalinen osaamisprofiili: osaaminen, kokemus, pätevyydet ja koulutus.</p>
    </div>
  </div>;
}

const EDGE = [
  { i: 'zap', t: 'Tekoäly etuovena', d: 'Tarpeesta suunnitelma ja hinta heti.' },
  { i: 'users', t: 'Yhteinen pooli', d: 'Osaajat yli yritysrajojen samassa joukossa.' },
  { i: 'heart', t: 'Automaattiset Crewit', d: 'Hyvät tiimit syntyvät työstä ja jäävät elämään.' },
  { i: 'shield', t: 'Urakoitsijan vastuu', d: 'Kiinteä hinta ja eteneminen livenä.' },
];

function Quality() {
  return <section id="laatu" className="at-band" aria-labelledby="at-quality-title">
    <div className="at-wrap at-split">
      <div className="at-media at-media--tall" data-reveal>
        <img className="at-media__img" src={`${IMG}/cover-writer.webp`} alt="Tekijä kirjaa työn tietoja muistiin." loading="lazy" />
        <Pill className="at-pill--soft at-pill--b1" icon="shield" t="Osaaminen varmennettu" />
        <Pill className="at-pill--soft at-pill--b2" icon="thumb" t="Työ kuitattu" s="2 min sitten" />
      </div>
      <div>
        <p className="at-kicker at-kicker--blue" data-reveal>Laatu</p>
        <h2 id="at-quality-title" className="at-h2 at-ink" data-reveal>Oikea ihminen oikeaan tehtävään.</h2>
        <p className="at-lead" data-reveal>Säännöt suojaavat sekä tekijää että asiakasta. Niissä erotumme keikka-alustoista.</p>
        <ul className="at-trust">
          {TRUST.map((t, i) => <li key={t.t} data-reveal style={d(i)}>
            <span className="at-trust__i"><Icon n={t.i} /></span>
            <span><b>{t.t}</b><small>{t.d}</small></span>
          </li>)}
        </ul>
      </div>
    </div>
    <div className="at-wrap">
      <Profile />
      <h3 className="at-h3 at-ink" data-reveal>Neljä osaa, joista Get to Work muodostuu</h3>
      <p className="at-lead" data-reveal>Automatisoimme kaiken vastuun ympärillä, emme vastuuta. Tekoäly hoitaa hallinnon, jotta ihmiset voivat keskittyä työhön.</p>
      <div className="at-edge">
        {EDGE.map((e, n) => <div key={e.t} className="at-edge__card" data-reveal style={d(n)}>
          <span className="at-edge__n">{String(n + 1).padStart(2, '0')}</span>
          <span className="at-edge__i"><Icon n={e.i} /></span>
          <b>{e.t}</b><small>{e.d}</small>
        </div>)}
      </div>
      <p className="at-tagline" lang="en" data-reveal>People powered. AI assisted.</p>
    </div>
  </section>;
}

// --- Meistä ------------------------------------------------------------------------------------

const DUAL = ['get work done.', 'get to work.'];

function Dual() {
  const [ref, on] = useVisible<HTMLParagraphElement>(0.6);
  const [i] = useCycle(DUAL.length, 2600, on);
  return <p ref={ref} className="at-dual" lang="en" data-reveal aria-label="Better ways to get work done. Better ways to get to work.">
    <span aria-hidden="true">Better ways to</span>{' '}
    <span className="at-dual__rot" aria-hidden="true">
      {DUAL.map((w, n) => <span key={w} className={n === i ? 'is-on' : ''}>{w}</span>)}
    </span>
  </p>;
}

const MEANING = [
  { i: 'star', t: 'Sinä tuot osaamisen', d: 'Teet sitä, missä olet hyvä, omassa Crewissäsi ja ilman omaa yritystä.' },
  { i: 'shield', t: 'Me varmistamme laadun', d: 'Get to Work huolehtii, että palvelu vastaa sitä, mitä luvattiin.' },
  { i: 'trend', t: 'Me tuomme näkyvyyden', d: 'Markkinointi, asiakkaat ja tekoäly toimivat taustalla puolestasi.' },
];

function About() {
  return <section id="meista" className="at-band at-band--tint" aria-labelledby="at-about-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal>Meistä</p>
      <h2 id="at-about-title" className="at-h2 at-ink" data-reveal>Enemmän kuin keikkojen välitys.</h2>
      <p className="at-lead" data-reveal>Oman työn tai yrityksen luominen on nykyään vaikeaa. Keikkatyössä tekijä jää usein yksin: pitäisi löytää asiakkaat, hoitaa markkinointi ja todistaa osaamisensa. Get to Work on väliporras ja paikka lahjakkaille ihmisille, myös niille, jotka osaavat monta asiaa. Crewin kautta voit tarjota osaamistasi palveluna turvallisesti, ja työllä on isompi merkitys.</p>
      <div className="at-sol at-sol--white">
        {MEANING.map((m, n) => <div key={m.t} className="at-sol__card" data-reveal style={d(n)}>
          <span className="at-sol__i"><Icon n={m.i} /></span>
          <b>{m.t}</b><small>{m.d}</small>
        </div>)}
      </div>
      <Dual />
      <figure className="at-wide" data-reveal>
        <img src={`${IMG}/street.webp`} alt="Get to Workin tekijöitä kadulla toimiston edessä." loading="lazy" />
      </figure>
      <div className="at-mv">
        <div className="at-mv__card" data-reveal><p className="at-kicker at-kicker--blue">Missio</p><p>Tehdä oman osaamisen tarjoamisesta turvallista ja töiden teettämisestä helppoa.</p></div>
        <div className="at-mv__card at-mv__card--blue" data-reveal style={d(1)}><p className="at-kicker">Visio</p><p>Paikka, jossa asiat saadaan tehtyä ja oikeat ihmiset pääsevät tekemään oikeita asioita.</p></div>
      </div>
      <p className="at-promise" data-reveal>Homma hoidetaan. <span>Se on lupauksemme.</span></p>
      <p className="at-tagline at-tagline--center" data-reveal>Ei tehdä mitään yksin. Hyvä työ on ryhmätyötä.</p>
    </div>
  </section>;
}

// --- Lopetus ---------------------------------------------------------------------------------

// --- Get to Work PRO: laajempi yhteistyö, jäsenyyden tapaan ----------------------------------

const PRO_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Get to Work PRO')}`;

const PRO_ITEMS = [
  { i: 'users', t: 'Oma vastuuhenkilö', d: 'Yksi yhteyshenkilö koko kokonaisuudelle.' },
  { i: 'doc', t: 'Yhteinen suunnitelma', d: 'Tavoitteet, vaiheet ja resurssit sovitaan yhdessä.' },
  { i: 'shield', t: 'Työnjohto', d: 'Me johdamme tekijät, sinun ei tarvitse.' },
  { i: 'layers', t: 'Useampi Crew', d: 'Esimerkiksi siivous, logistiikka ja markkinointi samassa kokonaisuudessa.' },
  { i: 'star', t: 'Laatu ja raportointi', d: 'Säännöllinen raportti tehdystä ja seuraavista askelista.' },
  { i: 'calendar', t: 'Jatkuvuus', d: 'Varahenkilöt, ettei työ katkea poissaoloihin.' },
  { i: 'zap', t: 'Tekoäly taustalla', d: 'Tarjoukset, aikataulut ja resurssit pysyvät ajan tasalla.' },
  { i: 'euro', t: 'Yksi sopimus, yksi lasku', d: 'Selkeä kokonaisuus ilman erillisiä tilauksia.' },
];

const PRO_CREWS = [
  { k: 'Cleaning Crew', s: 'Käynnissä', w: 100 },
  { k: 'Logistics Crew', s: 'Ensi viikolla', w: 55 },
  { k: 'Marketing Crew', s: 'Kuukausisuunnitelma', w: 75 },
];

function Pro() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  return <section id="pro" className="at-band at-pro" aria-labelledby="at-pro-title">
    <div className="at-wrap">
      <p className="at-kicker" data-reveal><span lang="en">Get to Work PRO</span> · Kehitteillä</p>
      <h2 id="at-pro-title" className="at-h2" data-reveal>Kun tarvitset kumppanin, et vain tekijöitä.</h2>
      <p className="at-lead at-lead--on-blue" data-reveal>Crew kantaa jo ison vastuun yksittäisestä työstä. PRO on laajempaa ja jatkuvaa yhteistyötä: olemme mukana suunnittelussa, työnjohdossa ja laadussa, ja tekoäly pitää kokonaisuuden koossa. Vähän kuin jäsenyys, jolla Get to Work toimii tiiminne jatkeena.</p>
      <div className="at-pro__grid">
        <ul className="at-pro__list">
          {PRO_ITEMS.map((x, n) => <li key={x.t} data-reveal style={d(n % 4)}>
            <span className="at-pro__i"><Icon n={x.i} /></span>
            <span><b>{x.t}</b><small>{x.d}</small></span>
          </li>)}
        </ul>
        <div ref={ref} className={`at-pro__card${inView ? ' is-in' : ''}`} data-reveal aria-hidden="true">
          <div className="at-pro__head"><b>Asiakas Oy</b><span lang="en">PRO</span></div>
          <p className="at-pro__k">Vastuuhenkilö</p>
          <div className="at-pro__lead"><Face c="c02-lasit" /><span><b lang="en">Crew Manager</b><small>Vastaa koko kokonaisuudesta</small></span></div>
          <p className="at-pro__k">Crewit</p>
          {PRO_CREWS.map((c, n) => <div key={c.k} className="at-pro__crew" style={v('--i', n)}>
            <span><b lang="en">{c.k}</b><small>{c.s}</small></span>
            <span className="at-pro__bar"><span style={v('--w', `${c.w}%`)} /></span>
          </div>)}
          <div className="at-pro__report"><Icon n="doc" />Kuukausiraportti valmis<span className="at-pro__ok"><Check /></span></div>
          <p className="at-pro__src">Esimerkki</p>
        </div>
      </div>
      <a className="at-btn at-btn--white" href={PRO_HREF} data-reveal>Kiinnostaako? Kerro meille <span aria-hidden="true">→</span></a>
    </div>
  </section>;
}

function Closing() {
  return <section className="at-close" data-section-dock-hide aria-labelledby="at-close-title">
    <div className="at-close__card">
      <img className="at-close__img" src={`${IMG}/storefront.webp`} alt="" loading="lazy" />
      <div className="at-close__inner">
        <h2 id="at-close-title" className="at-close__title">Selitä tarpeesi. Get to Work saa sen tehtyä.</h2>
        <div className="at-hero__btns">
          <a className="at-btn at-btn--pri at-btn--wide" href={ORDER_HREF}>Kerro tarpeesi ilmaiseksi</a>
          <a className="at-btn at-btn--soft at-btn--wide" href={WORK_HREF}>Ala tienata Get to Workissa</a>
        </div>
        <p className="at-hero__foot"><span lang="en">Prompt to done.</span> Kehitämme Get to Workia parhaillaan.</p>
      </div>
    </div>
  </section>;
}
