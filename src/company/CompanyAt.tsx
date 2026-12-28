import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SectionDock, type DockItem } from './SectionDock.tsx';
import { interceptClick } from '../router.ts';
import './company.css';
import './company-light.css';
import './company-at.css';

// "Tietoa yrityksestä", Airtasker-henkinen vaalea ilme: valkoinen pohja, isot tiiviit otsikot,
// sininen ja laivastonsininen pinta, kelluvat käyttöliittymäkortit ja Get to Workin omat 3D-hahmot.
// The Restart Company
// Kuvitteelliset esimerkit; osaajayhteisöä rakennetaan parhaillaan.

const EMAIL = 'rasmus@gettowork.fi';
const ORDER_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Yritykseni Restart')}&body=${encodeURIComponent('Mitä haluaisit saavuttaa?\n\nMikä estää sinua tällä hetkellä?\n\n')}`;
const PARTNER_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Kumppaniksi')}`;
const WORK_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Tekijäksi Get to Workiin')}`;
const IMG = '/img/tietoa';

/** Otsikko- ja leipätekstifontit (Schibsted Grotesk ja Manrope). */
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@600;700;800&family=Manrope:wght@400;500;600;700&display=swap';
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

const DOCK: DockItem[] = [
  { id: 'miksi', label: 'Miksi' },
  { id: 'mita-teemme', label: 'Mitä teemme' },
  { id: 'nopeus', label: 'Nopeus' },
  { id: 'nain-se-toimii', label: 'Näin se toimii' },
  { id: 'tavat', label: 'Esimerkit' },
  { id: 'crews', label: 'Tiimit' },
  { id: 'tyontekijoille', label: 'Osaajille' },
  { id: 'laatu', label: 'Laatu' },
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

/** Tietoa yrityksestä: koko Get to Workin malli yhdellä sivulla, jokaisesta osiosta vain tärkein. */
export function Company() {
  return <Shell dock={DOCK}>{ref => <>
    <Hero headingRef={ref} kicker="Get to Work · The Restart Company"
      t1="Jos perustaisit yrityksesi tänään," t2="mitä tekisit toisin?"
      sub="Autamme vakiintuneita yrityksiä uudistamaan tapaansa tehdä töitä. Tuomme tiimiisi uuden sukupolven osaamista, tekoälyä ja käytännön apua muutoksen toteuttamiseen."
      primary={{ label: 'Löydä kehityskohteesi', to: '/' }} secondary={{ label: 'Liity osaajayhteisöön', href: '#tyontekijoille' }}
      note="Tee maksuton yrittäjätesti. Saat 90 päivän Restart-suunnitelman jättämällä yhteystietosi." />
    <Why />
    <WhatWeDo />
    <Speed />
    <HowItWorks />
    <Ways />
    <Crews />
    <Workers />
    <Quality />
    <About />
    <FAQ />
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

function Hero({ headingRef, kicker = 'Get to Work', t1, t2, sub, primary, secondary, note, chips, figs = ['up-pipo', 'up-lasit-r'] }: {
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
        <p className="at-hero__foot" lang="en">Better ways to get work done.</p>
      </div>
    </div>
  </section>;
}

// --- Miksi (sininen osio): ongelma kääntyy ratkaisuksi ------------------------------------

const FIXES = [
  ['Henkilöstövuokraus', 'Työntekijä ja työaika välitetään asiakkaalle.', 'Get to Work kokoaa tiimin ja johtaa työtä.'],
  ['Freelancer-markkinapaikka', 'Asiakas etsii tekijät ja johtaa kokonaisuutta.', 'Yksi kumppani vastaa yhteisestä lopputuloksesta.'],
  ['Kevytyrittäjäpalvelu', 'Tekijä hankkii itse asiakkaat ja projektit.', 'Get to Work hankkii projektit, tiimin ja tuen.'],
] as const;

function Fixes() {
  const [ref, on] = useVisible<HTMLDivElement>(0.4);
  const [i, pick] = useCycle(FIXES.length, 3200, on);
  return <div ref={ref} className="at-fix" data-reveal>
    <div className="at-fix__list" role="group" aria-label="Työn tekemisen mallit">
      {FIXES.map(([p], n) => <button key={p} type="button" aria-pressed={n === i}
        className={`at-fix__btn${n === i ? ' is-on' : ''}`} onClick={() => pick(n)}>
        <span className="at-fix__n">{String(n + 1).padStart(2, '0')}</span>{p}
      </button>)}
    </div>
    <div className="at-fix__card" aria-live="polite">
      <div key={i} className="at-fix__in">
        <p className="at-fix__k">{FIXES[i][0]}</p>
        <p className="at-fix__p" style={{ textDecoration: 'none' }}>{FIXES[i][1]}</p>
        <span className="at-fix__arrow" aria-hidden="true"><Icon n="arrow" /></span>
        <p className="at-fix__k at-fix__k--blue">Get to Work</p>
        <p className="at-fix__s">{FIXES[i][2]}</p>
      </div>
      <span className="at-fix__bar" aria-hidden="true"><span key={i} /></span>
    </div>
  </div>;
}

function Why() {
  return <section id="miksi" className="at-band at-band--blue" aria-labelledby="at-why-title">
    <div className="at-wrap at-split">
      <div>
        <h2 id="at-why-title" className="at-h2" data-reveal>Kaikkien ei tarvitse perustaa startupia.</h2>
        <p className="at-lead at-lead--on-blue" data-reveal>Talot tarvitsevat huoltoa, tavarat kuljetusta ja toimistot siivousta. Yrityksesi on ehkä tehnyt tätä jo vuosikymmeniä. Samalla työpäivään on voinut kertyä viisi järjestelmää, kolme taulukkoa ja monta vaihetta, joiden syytä kukaan ei enää muista.</p>
        <p className="at-lead at-lead--on-blue at-strong" data-reveal>Mitä jos voisit aloittaa alusta kaikella sillä kokemuksella, joka sinulla on tänään? Me kutsumme sitä Restartiksi.</p>
      </div>
      <div className="at-media" data-reveal>
        <img className="at-media__img" src={`${IMG}/workspace.webp`} alt="Get to Workin tekijöitä saman pöydän ääressä." loading="lazy" />
        <Float className="at-float--tr" k="Uusi projekti" v="Markkinointi" />
        <Pill className="at-pill--lime at-pill--ml" icon="bell" t="Tiimi kootaan!" />
      </div>
    </div>

  </section>;
}

// --- Mitä teemme: mikä Get to Work on ja kaksi palvelumallia --------------------------------

const PILLARS = [
  { i: 'search', t: 'Liiketoiminta', d: 'Käymme yhden työn läpi alusta loppuun. Missä aikaa kuluu, kauppa viivästyy tai kate katoaa?' },
  { i: 'zap', t: 'Teknologia', d: 'Poistamme turhat vaiheet ja kokeilemme, missä automaatio tai tekoäly säästää työtä turvallisesti.' },
  { i: 'users', t: 'Ihmiset', d: 'Tuomme tarvittavat osaajat tiimisi rinnalle. Kokeilemme uutta työtapaa yhdessä ja opetamme sen käyttäjille.' },
];

type Maker = { role: string; d: string; img: string; pos?: string };
/** Kuvitetut esimerkit verkostoon sopivasta osaamisesta. Ei tilattavia yksittäisiä tekijöitä. */
const PROS: Maker[] = [
  { role: 'Markkinoinnin strategisti', d: 'Asiakasymmärrys, kohdennus ja viesti', img: 'p3-tweed' },
  { role: 'Visuaalinen suunnittelija', d: 'Ilme ja luova konsepti', img: 'p1-turkoosi' },
  { role: 'Verkkosuunnittelija', d: 'Digipalvelut ja ostopolut', img: 'p2-lasit' },
  { role: 'Sisällöntuottaja', d: 'Sisällöt, tekstit ja tarinat', img: 'p5-kihara' },
  { role: 'Myynnin asiantuntija', d: 'Asiakashankinta ja myyntiprosessit', img: 'p4-vaalea' },
  { role: 'Videoeditoija', d: 'Luova video ja liikkuva kuva', img: 'p8-pinkki' },
  { role: 'Tekoälyasiantuntija', d: 'Tekoälyratkaisut ja automaatio', img: 'p7-pipo' },
  { role: 'Projektipäällikkö', d: 'Työn johtaminen ja koordinointi', img: 'p6-luumu' },
  { role: 'Analytiikan asiantuntija', d: 'Mittarit, seuranta ja kehittäminen', img: 'p2-lasit' },
  { role: 'Kuvaaja', d: 'Yritysvideot ja tuotekuvat', img: 'p5-kihara' },
  { role: 'Ohjelmistokehittäjä', d: 'Tekninen toteutus ja integraatiot', img: 'p4-vaalea' },
  { role: 'Prosessien kehittäjä', d: 'Sujuvammat toimintatavat', img: 'p8-pinkki' },
];

function ProCard({ p }: { p: Maker }) {
  return <div className="at-proc">
    <span className="at-proc__img"><img src={`${IMG}/${p.img}.webp`} alt="" loading="lazy" style={p.pos ? { objectPosition: p.pos, height: '100%' } : undefined} /></span>
    <span className="at-proc__t"><b>{p.role}</b><small>{p.d}</small></span>
  </div>;
}

/** Osaajat liukuvat hitaasti ylöspäin rajatun laatikon sisällä (Airtaskerin tapaan); hiiri tai kosketus pysäyttää. */
function Pros() {
  return <div className="at-marq" data-reveal>
    <div className="at-marq__track" style={v('--n', PROS.length)}>
      <ul className="at-marq__list">{PROS.map(p => <li key={p.role}><ProCard p={p} /></li>)}</ul>
      <ul className="at-marq__list" aria-hidden="true">{PROS.map(p => <li key={p.role}><ProCard p={p} /></li>)}</ul>
    </div>
  </div>;
}

function WhatWeDo() {
  return <section id="mita-teemme" className="at-band" aria-labelledby="at-what-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal>Mikä on Restart?</p>
      <h2 id="at-what-title" className="at-h2 at-ink" data-reveal>Pidetään se, mikä toimii. Uudistetaan loput.</h2>
      <p className="at-lead" data-reveal>Sinä tunnet asiakkaasi ja toimialasi. Me autamme löytämään arjesta yhden asian, jonka muuttaminen hyödyttää sekä asiakkaitasi että henkilöstöäsi.</p>


      <div className="at-sol">
        {PILLARS.map((s, n) => <div key={s.t} className="at-sol__card" data-reveal style={d(n)}>
          <span className="at-sol__i"><Icon n={s.i} /></span>
          <b>{s.t}</b><small>{s.d}</small>
        </div>)}
      </div>
      <p className="at-note" data-reveal><b>Yksi kumppani. Yksi tavoite.</b> Tarpeen mukaan valitsemme myös työkalut, teknologian ja tekoälyn.</p>

      <div className="at-people">
        <div>
          <h3 className="at-h3 at-ink" data-reveal>Uutta osaamista osaksi yritystäsi.</h3>
          <p className="at-lead" data-reveal>Tarvitsetko markkinoinnin vetäjän muutamaksi kuukaudeksi tai tekijän automatisoimaan tarjousprosessin? Interim-osaaja työskentelee määräajan tiimisi rinnalla. Get to Work johtaa toteutusta ja vastaa sovitusta lopputuloksesta.</p>
          <a className="at-btn at-btn--pri at-people__btn" href={ORDER_HREF} data-reveal>Kerro osaamistarpeesi</a>
          <p className="at-small" data-reveal>Kuvitettuja esimerkkejä osaamisalueista.</p>
        </div>
        <Pros />
      </div>
    </div>
  </section>;
}

// --- Näin se toimii: tekoälyavustaja ja työn vaativuus -------------------------------------

const STEPS = [
  { t: 'Tutustutaan', d: 'Tee yrittäjätesti tai kerro suoraan, mikä yrityksessäsi vie liikaa aikaa.' },
  { t: 'Valitaan kohde', d: 'Mittaamme lähtötilanteen ja sovimme tavoitteesta, aikataulusta ja hinnasta.' },
  { t: 'Ryhdytään töihin', d: 'Kokoamme tiimin ja toteutamme ensimmäisen rajatun muutoksen yhdessä henkilöstösi kanssa.' },
  { t: 'Todistetaan tulokset', d: 'Vertaamme tulosta lähtötilanteeseen ja varmistamme, että tiimisi osaa jatkaa itsenäisesti.' },
];

type Msg = { me?: boolean; t?: string; photo?: string };
type Chat = {
  chip: string; msgs: Msg[]; level: string;
  todo?: string[];
  plan: [string, string][];
  edit: [string, string];
  patch?: [string, string];
};

const CHATS: Chat[] = [
  {
    chip: 'Markkinointi', level: 'Professional',
    msgs: [
      { me: true, t: 'Markkinointimme ei tuo tarpeeksi uusia asiakkaita.' },
      { t: 'Miten asiakkaat löytävät yrityksenne ja mistä yhteydenotot nyt syntyvät?' },
      { me: true, t: 'Somessa on näkyvyyttä, mutta tarjouspyyntöjä tulee vähän.' },
      { t: 'Tutkitaan ensin kohderyhmä, viesti ja ostopolku. Sen pohjalta kootaan tiimi.' },
    ],
    todo: ['Nykytilan ja asiakaspolun selvitys', 'Yhteinen markkinointisuunnitelma', 'Ilme, sisältö ja toimiva ostopolku', 'Tulosten seuranta'],
    plan: [['Tiimi', 'Strategia, luova työ ja teknologia'], ['Tavoite', 'Enemmän oikeita yhteydenottoja'], ['Johto', 'Get to Work'], ['Hinta ja aikataulu', 'Sovitaan rajauksen perusteella']],
    edit: ['Voimmeko aloittaa ostopolusta?', 'Tarkennetaan suunnitelma sen mukaan.'],
    patch: ['Tavoite', 'Ostopolun parantaminen ensin'],
  },
  {
    chip: 'Myynti', level: 'Professional',
    msgs: [
      { me: true, t: 'Myyntimme on liian riippuvaista yrittäjästä.' },
      { t: 'Selvitetään, missä uusien asiakkaiden hankinta ja myynnin seuranta katkeavat.' },
      { me: true, t: 'Emme ehdi seuraamaan kaikkia yhteydenottoja.' },
      { t: 'Kootaan tiimi selkeyttämään myyntiprosessi ja rakentamaan siihen tukevat työkalut.' },
    ],
    todo: ['Myyntiprosessin kartoitus', 'Yhteinen toimintamalli', 'CRM ja seuranta'],
    plan: [['Tiimi', 'Myynti, prosessit ja teknologia'], ['Tavoite', 'Selkeämpi myyntiprosessi'], ['Johto', 'Get to Work'], ['Hinta ja aikataulu', 'Sovitaan rajauksen perusteella']],
    edit: ['Voimmeko hyödyntää nykyistä CRM:ää?', 'Kyllä, kartoitamme sen osana suunnittelua.'],
    patch: ['Tavoite', 'Selkeämpi prosessi nykyisellä CRM:llä'],
  },
  {
    chip: 'Prosessit', level: 'Professional',
    msgs: [
      { me: true, t: 'Meillä kuluu liikaa aikaa toistuviin manuaalisiin tehtäviin.' },
      { t: 'Käydään läpi työvaiheet ja selvitetään, missä aikaa oikeasti kuluu.' },
      { me: true, t: 'Tietojen siirtämiseen järjestelmien välillä.' },
      { t: 'Suunnitellaan toimintamalli ja kootaan tiimi toteuttamaan sopiva automaatio.' },
    ],
    todo: ['Työvaiheiden ja pullonkaulojen selvitys', 'Ratkaisun suunnittelu', 'Toteutus, testaus ja perehdytys'],
    plan: [['Tiimi', 'Prosessit, automaatio ja kehitys'], ['Tavoite', 'Vähemmän manuaalisia työvaiheita'], ['Johto', 'Get to Work'], ['Hinta ja aikataulu', 'Sovitaan rajauksen perusteella']],
    edit: ['Aloitetaan vain yhdestä työvaiheesta.', 'Rajataan ensimmäinen toteutus siihen.'],
    patch: ['Tavoite', 'Yhden työvaiheen automatisointi'],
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
      <b>Get to Work</b>
      <span className="at-chat__tag">Esimerkki</span>
    </div>
    <div className="co-prompt__chips at-chat__chips" role="group" aria-label="Esimerkkitarpeet">
      {CHATS.map((c, i) => <button key={c.chip} type="button" className={`co-chip${i === ex ? ' is-on' : ''}`} aria-pressed={i === ex} onClick={() => choose(i)}>{c.chip}</button>)}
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
      {choice === 'ok' && <div className="at-msg">{'Esimerkki: seuraavaksi sovitaan projektista ja kootaan tiimi.'} <span className="at-msg__done"><Check /> Suunnitelma hyväksytty</span></div>}
      {choice === 'edit' && <><div className="at-msg at-msg--me">{chat.edit[0]}</div><div className="at-msg at-msg--late">{chat.edit[1]}</div></>}
      {choice === 'no' && <div className="at-msg">Esimerkki: suunnitelma hylätty, projektia ei aloiteta.</div>}
    </div>
    <div className="at-chat__input" aria-hidden="true">
      <span>Kuvitteellinen keskustelu</span>
      <Icon n="mic" /><span className="at-chat__send"><Icon n="send" /></span>
    </div>
  </div>;
}

const LEVELS = [
  { k: 'Markkinointi', icon: 'trend', d: 'Hyvä palvelu jää piiloon.', ex: 'Rakennamme kampanjan ja ostopolun. Mittaamme, kuinka moni kävijä pyytää tarjouksen.', who: [['c06-luumu', 'Strategia'], ['c04-vaalea', 'Luova työ'], ['c08-pinkki', 'Teknologia']] },
  { k: 'Myynti', icon: 'users', d: 'Tarjouspyynnöt jäävät sähköpostiin.', ex: 'Ohjaamme pyynnöt suoraan CRM:ään, nimeämme vastuuhenkilön ja seuraamme vastausaikaa.', who: [['c02-lasit', 'Myynti'], ['c05-punakihara', 'Prosessit'], ['c07-pipo', 'Teknologia']] },
  { k: 'Prosessit', icon: 'tool', d: 'Samat tiedot syötetään kolmesti.', ex: 'Yhdistämme tilauksen ja työmääräyksen. Vertaamme kirjaamiseen kuluvaa aikaa ja virheiden määrää.', who: [['c07-pipo', 'Prosessit'], ['c02-lasit', 'Automaatio'], ['c04-vaalea', 'Kehitys']] },
  { k: 'Asiakaspalvelu', icon: 'users', d: 'Samat kysymykset toistuvat.', ex: 'Kokoamme ohjeet ja otamme käyttöön tekoälyn tekemät vastausluonnokset. Asiakaspalvelija tarkistaa vastauksen.', who: [['c07-pipo', 'Prosessit'], ['c02-lasit', 'Automaatio'], ['c04-vaalea', 'Kehitys']] },
  { k: 'Johtaminen', icon: 'trend', d: 'Kaikki odottavat yrittäjän päätöstä.', ex: 'Sovimme päätösvallasta ja yhteisestä viikkoraportista. Seuraamme, kuinka moni asia ratkeaa ilman yrittäjää.', who: [['c02-lasit', 'Johto'], ['c05-punakihara', 'Prosessit'], ['c07-pipo', 'Teknologia']] },
  { k: 'Tekoäly', icon: 'zap', d: 'Tekoälystä on puhuttu, mutta mistä aloittaa?', ex: 'Kokeilemme yhtä työvaihetta, kuten tarjousluonnoksen laatimista. Mittaamme ajan myös tarkistuksineen.', who: [['c07-pipo', 'Prosessit'], ['c02-lasit', 'Automaatio'], ['c04-vaalea', 'Kehitys']] },
] as const;

function Levels() {
  const [i, pick] = useState(0);
  const l = LEVELS[i];
  return <div className="at-levels" data-reveal>
    <div className="at-levels__tabs" role="tablist" aria-label="Esimerkkiprojektit">
      {LEVELS.map((x, n) => <button key={x.k} type="button" role="tab" aria-selected={i === n}
        className={`at-levels__tab${i === n ? ' is-on' : ''}`} onClick={() => pick(n)}>
        <Icon n={x.icon} />
        {x.k}
      </button>)}
    </div>
    <div key={i} className="at-levels__panel" role="tabpanel">
      <div>
        <p className="at-levels__d">{l.d}</p>
        <p className="at-levels__ex"><span>Ratkaisu ja tavoite</span>{l.ex}</p>
      </div>
      <div className="at-levels__who">
        <span className="at-levels__k">Esimerkkitiimi</span>
        <div className="at-levels__faces">
          {l.who.map(([c, r], n) => <span key={`${c}-${n}`} className="at-levels__face" style={v('--i', n)}><Face c={c} /><small>{r}</small></span>)}
        </div>
      </div>
    </div>
  </div>;
}

function HowItWorks() {
  return <section id="nain-se-toimii" className="at-band at-band--navy" aria-labelledby="at-how-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal>Näin se toimii</p>
      <h2 id="at-how-title" className="at-h2 at-ink" data-reveal>Ideasta käytäntöön.</h2>
      <div className="at-how">
        <div>
          <p className="at-lead" data-reveal>Ensimmäinen Restart voi olla yksi rajattu projekti. Jos muutos vaatii pidempää tukea, sovitaan jatkosta yhdessä.</p>
          <ol className="at-steps">
            {STEPS.map((s, i) => <li key={s.t} data-reveal style={d(i)}>
              <span className="at-steps__n">{i + 1}</span>
              <span><b>{s.t}</b><small>{s.d}</small></span>
            </li>)}
          </ol>
          <a className="at-btn at-btn--pri at-btn--block" href={ORDER_HREF} data-reveal>Suunnitellaan ensimmäinen Restart</a>
        </div>
        <ChatDemo />
      </div>
      <div className="at-guard" data-reveal>
        <span className="at-trust__i"><Icon n="shield" /></span>
        <p><b>Yksi yhteinen tavoite ja vastuu kokonaisuudesta.</b> Keskustelu on esimerkki. Kaikki oikeat projektit suunnitellaan ihmisten kesken, ja toteutuksesta sovitaan erikseen.</p>
      </div>
    </div>
  </section>;
}

/** Yrityksille: kolme tapaa saada työ tehtyä. */
function Ways() {
  return <section id="tavat" className="at-band" aria-labelledby="at-ways-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal>Kuvitteellisia asiakastilanteita</p>
      <h2 id="at-ways-title" className="at-h2 at-ink" data-reveal>Mistä yrityksesi Restart alkaa?</h2>
      <p className="at-lead" data-reveal>Aloitamme markkinoinnista ja digitaalisesta kehityksestä. Muut esimerkit näyttävät, mihin laajennamme osaajaverkoston kasvaessa. Varmistamme tekijöiden saatavuuden ennen kuin sovimme työstä.</p>
      <Levels />
      <p className="at-note" data-reveal><b>Yksi projektinjohto.</b> Jokaisen osaajan työ palvelee samaa tavoitetta. Get to Work vastaa suunnitelmasta ja sovitusta toteutuksesta.</p>
      <div id="pro" className="at-propill" data-reveal>
        <span className="at-propill__badge" lang="en">SHOW</span>
        <div className="at-propill__text">
          <p className="at-propill__t">Ensimmäisiä ratkaisuja: <span lang="en">Webshow</span></p>
          <p className="at-propill__d">Tuotteistettu kampanja lanseeraukseen, sesonkiin tai yhteistyöhön.</p>
        </div>
        <a className="at-btn at-btn--pri at-propill__btn" href="https://webshow.fi">Tutustu Webshow’hun</a>
      </div>
    </div>
  </section>;
}

// --- Our Crews ---------------------------------------------------------------------------

const CREWS = [
  { k: 'Yhteinen markkinointi', spec: 'Markkinointi', icon: 'trend', faces: ['c04-vaalea', 'c06-luumu', 'c07-pipo'], jobs: ['Strategisti', 'Luova suunnittelija', 'Tekninen toteuttaja'] },
  { k: 'Sujuvampi myynti', spec: 'Myynti', icon: 'users', faces: ['c07-pipo', 'c05-punakihara', 'c04-vaalea'], jobs: ['Myynnin asiantuntija', 'Prosessien kehittäjä', 'CRM-osaaja'] },
  { k: 'Tehokkaammat prosessit', spec: 'Toimintatavat', icon: 'tool', faces: ['c08-pinkki', 'c07-pipo', 'c06-luumu'], jobs: ['Prosessiasiantuntija', 'Automaatio-osaaja', 'Kehittäjä'] },
];

function Crews() {
  const [ref, on] = useVisible<HTMLDivElement>(0.4);
  const [i, pick] = useCycle(CREWS.length, 3600, on);
  const c = CREWS[i];
  return <section id="crews" className="at-band at-band--tint" aria-labelledby="at-crews-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal>Projektitiimit</p>
      <h2 id="at-crews-title" className="at-h2 at-ink" data-reveal>Oikeat ihmiset. Yksi tiimi.</h2>
      <p className="at-lead" data-reveal>Kokoamme jokaiseen projektiin sopivan tiimin verkoston eri osaajista. Get to Work hankkii projektit ja johtaa työtä. Hyvin yhdessä toimivat tiimit voivat jatkaa seuraaviin projekteihin.</p>

      <div ref={ref} data-reveal>
        <div className="at-tabs" role="tablist" aria-label="Esimerkkitiimit">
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
            <p className="at-crew__name">{c.k}</p>
            <div className="at-crew__jobs">{c.jobs.map((j, n) => <span key={j} style={v('--i', n)}>{j}</span>)}</div>
          </div>
          <div className="at-crew__meta">
            <span><Icon n="users" />Yhteinen tavoite</span>
            <span><Icon n="star" />Get to Work johtaa</span>
          </div>
        </div>
      </div>
      <p className="at-note" data-reveal>Kortit havainnollistavat, miten erilainen osaaminen voi yhdistyä projektitiimiksi. Rakennamme verkostoa, johon voivat liittyä niin yksittäiset osaajat kuin kumppaniyritykset. <a className="at-link" href={PARTNER_HREF}>Kumppaniksi <span aria-hidden="true">→</span></a></p>
    </div>
  </section>;
}

// --- Työntekijöille (sininen osio) ja urapolku ----------------------------------------------

const PERKS = [
  'Saat tiimin, projektinjohdon ja tukea työhösi.',
  'Opit hyödyntämään yhteisiä tekoälytyökaluja.',
  'Hyvä yhteistyö voi jatkua seuraavassa projektissa.',
  'Haluamme palkita tehokkuudesta ja työn laadusta.',
];

function Workers() {
  return <section id="tyontekijoille" className="at-band at-band--blue" aria-labelledby="at-workers-title">
    <div className="at-wrap at-split at-split--rev">
      <div className="at-media" data-reveal>
        <img className="at-media__img" src={`${IMG}/scene-camera.webp`} alt="Get to Workin tekijä valmistelee työtä kannettavan tietokoneen ääressä." loading="lazy" />
        <Float className="at-float--tr" k="Uusi projekti" v="Tiimi kootaan" />
        <Pill className="at-pill--lime at-pill--br" icon="grad" t="Yhteinen tavoite!" />
      </div>
      <div>
        <p className="at-kicker" data-reveal>Osaajille</p>
        <h2 id="at-workers-title" className="at-h2" data-reveal>Uudistetaan yrityksiä yhdessä.</h2>
        <p className="at-lead at-lead--on-blue" data-reveal>Rakennamme yhteisöä ihmisille, jotka haluavat yhdistää oman osaamisensa uuteen teknologiaan. Me hankimme asiakkaat ja johdamme projektit. Sinä pääset ratkaisemaan oikeita ongelmia yhdessä muiden tekijöiden kanssa.</p>
        <ul className="at-ticks" data-reveal>
          {PERKS.map(p => <li key={p}><Check />{p}</li>)}
        </ul>
        <p className="at-lead at-lead--on-blue" data-reveal>Rakennamme osaajaverkostoa parhaillaan. Yhteistyön sopimus- ja korvausmallit, mukaan lukien mahdolliset työsuhteet, määritellään erikseen.</p>
        <a className="at-btn at-btn--white" href={WORK_HREF} data-reveal>Liity osaajayhteisöön <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>;
}

// --- Laatu ja luottamus ------------------------------------------------------------------------

const TRUST = [
  { i: 'star', t: 'Aika', d: 'Kuinka nopeasti asiakas saa tarjouksen? Paljonko siihen tarvitaan työaikaa?' },
  { i: 'shield', t: 'Laatu', d: 'Kuinka moni tarjous menee kerralla oikein? Laskemme mukaan korjaukset.' },
  { i: 'users', t: 'Hyöty', d: 'Miten kustannus tarjousta kohden muuttui, kun mukaan lasketaan myös työkalut?' },
];

function Quality() {
  return <section id="laatu" className="at-band" aria-labelledby="at-quality-title">
    <div className="at-wrap at-split">
      <div className="at-media at-media--tall" data-reveal>
        <img className="at-media__img" src={`${IMG}/cover-writer.webp`} alt="Tekijä kirjaa työn tietoja muistiin." loading="lazy" />
        <Pill className="at-pill--soft at-pill--b1" icon="shield" t="Roolit sovittu" />
        <Pill className="at-pill--soft at-pill--b2" icon="thumb" t="Projektin seuranta" />
      </div>
      <div>
        <p className="at-kicker at-kicker--blue" data-reveal>Laatu</p>
        <h2 id="at-quality-title" className="at-h2 at-ink" data-reveal>Mikä muuttui käytännössä?</h2>
        <p className="at-lead" data-reveal>Sovimme etukäteen, mistä tunnistamme onnistumisen. Esimerkiksi tarjousprosessissa tarkastelemme kolmea asiaa.</p>
        <ul className="at-trust">
          {TRUST.map((t, i) => <li key={t.t} data-reveal style={d(i)}>
            <span className="at-trust__i"><Icon n={t.i} /></span>
            <span><b>{t.t}</b><small>{t.d}</small></span>
          </li>)}
        </ul>
      </div>
    </div>
  </section>;
}

// --- Meistä ------------------------------------------------------------------------------------

const MEANING = [
  { i: 'search', t: 'Projektit', d: 'Jokainen projekti kasvattaa asiakasymmärrystä ja tietoa toimivista ratkaisuista.' },
  { i: 'users', t: 'Tiimit', d: 'Osaajat oppivat toimimaan yhdessä ja rakentavat luottamusta.' },
  { i: 'trend', t: 'Opit', d: 'Kokemukset ja toimintatavat parantavat seuraavaa projektia.' },
];

function About() {
  return <section id="meista" className="at-band at-band--tint" aria-labelledby="at-about-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal>Meistä</p>
      <h2 id="at-about-title" className="at-h2 at-ink" data-reveal>Miksi perustimme Get to Workin?</h2>
      <p className="at-lead" data-reveal>Moni yrittäjä tietää, mitä haluaisi parantaa, mutta arki vie kaiken ajan. Samaan aikaan osaavat ihmiset etsivät tilaisuutta päästä näyttämään kykynsä. Perustimme Get to Workin kolmen veljeksen voimin tuodaksemme nämä ihmiset yhteen.</p>
      <div className="at-sol at-sol--white">
        {MEANING.map((m, n) => <div key={m.t} className="at-sol__card" data-reveal style={d(n)}>
          <span className="at-sol__i"><Icon n={m.i} /></span>
          <b>{m.t}</b><small>{m.d}</small>
        </div>)}
      </div>
      <div className="at-mv">
        <div className="at-mv__card" data-reveal><p className="at-kicker at-kicker--blue">Missio</p><p>Autamme yrityksiä uudistumaan yhdistämällä niiden kokemuksen uuden sukupolven osaamiseen ja teknologiaan.</p></div>
        <div className="at-mv__card at-mv__card--blue" data-reveal style={d(1)}><p className="at-kicker">Visio</p><p>Jokainen yritys voi hyödyntää uusinta teknologiaa ja jokainen osaaja pääsee tekemään merkityksellistä työtä.</p></div>
      </div>
      <p className="at-promise" data-reveal>Yrityksille ratkaisuja. <span>Osaajille yhteisö.</span></p>
      <p className="at-tagline at-tagline--center" data-reveal>The next great companies might already exist.</p>
    </div>
  </section>;
}

// --- Lopetus ---------------------------------------------------------------------------------

const CROWD = [['pipo', 0.7], ['kihara', 0.8], ['lasit', 0.9], ['luumu', 1], ['tweed', 1], ['turkoosi', 0.9], ['vaalea', 0.8], ['pinkki', 0.7]] as const;

function Closing() {
  return <section className="at-end" data-section-dock-hide aria-labelledby="at-close-title">
    <div className="at-end__in">
      <img className="at-end__logo" src="/group-2.svg" alt="Get to Work" width="500" height="176" loading="lazy" />
      <h2 id="at-close-title" className="at-end__title" data-reveal>Mitä tekisit <span>toisin?</span></h2>
      <div className="at-end__btns" data-reveal>
        <a className="at-btn at-end__btn" href={ORDER_HREF}>Suunnitellaan ensimmäinen Restart</a>
        <a className="at-btn at-end__btn at-end__btn--ghost" href={WORK_HREF}>Liity osaajayhteisöön</a>
      </div>
      <p className="at-end__foot">Get to Work · The Restart Company</p>
    </div>
    <ul className="at-end__crowd" aria-hidden="true" data-reveal>
      {CROWD.map(([n, sc], i) => <li key={n} style={{ ...v('--s', sc), ...v('--i', Math.abs(i - 3.5)) }}><img src={`${IMG}/up-${n}.webp`} alt="" loading="lazy" /></li>)}
    </ul>
  </section>;
}

function FAQ() {
  return <section className="at-band at-band--blue" aria-label="Usein kysyttyä">
    <div className="at-wrap">
      <details className="restart-faq">
        <summary>Usein kysyttyä · Miten Get to Work eroaa muista?</summary>
        <Fixes />
      </details>
    </div>
  </section>;
}

const money = new Intl.NumberFormat('fi-FI', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
function Speed() {
  const [hours, setHours] = useState(40);
  const [rate, setRate] = useState(150);
  const [factor, setFactor] = useState(10);
  const before = hours * rate;
  const after = before / factor;
  const controls = [
    ['Nykyinen työmäärä', hours, setHours, 1, 160, 1, ' h'],
    ['Tuntihinta', rate, setRate, 10, 300, 5, ' €'],
    ['Nopeutustavoite', factor, setFactor, 1, 10, 1, '×'],
  ] as const;
  return <section id="nopeus" className="at-band speed" aria-labelledby="speed-title">
    <div className="at-wrap speed-grid">
      <div>
        <p className="at-kicker">Tavoitteemme</p>
        <strong className="speed-ten">10×</strong>
        <h2 className="at-h2" id="speed-title">Kuinka paljon nopeammin tämän voisi tehdä?</h2>
        <p className="at-lead">Etsimme työvaiheita, jotka voimme tehdä kymmenen kertaa nopeammin laadusta tinkimättä. Laskemme mukaan myös tarkistukset ja korjaukset.</p>
      </div>
      <div className="speed-box">
        <h3 className="at-h3 at-ink">Kokeile omilla luvuilla</h3>
        {controls.map(([label, value, set, min, max, step, unit]) =>
          <label key={label}>{label}<b>{value}{unit}</b>
            <input type="range" aria-label={label} aria-valuetext={value + unit} min={min} max={max} step={step} value={value} onChange={e => set(Number(e.target.value))} />
          </label>)}
        <div className="speed-results" aria-live="polite">
          <div>Nykyisin · {hours} h<b>{money.format(before)}</b></div>
          <div>Tavoite · {(hours / factor).toLocaleString('fi-FI', { maximumFractionDigits: 2 })} h<b>{money.format(after)}</b></div>
          <div>Mahdollinen säästö<b>{money.format(before - after)}</b></div>
        </div>
        <small>Esimerkkilaskelma samalla tuntihinnalla. Todellinen säästö riippuu tehtävästä sekä käyttöönoton ja työkalujen kuluista.</small>
      </div>
    </div>
  </section>;
}
