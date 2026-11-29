import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SectionDock, type DockItem } from './SectionDock.tsx';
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
const WORK_HREF = `mailto:${EMAIL}?subject=${encodeURIComponent('Töihin Get to Workiin')}`;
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

const DOCK_ITEMS: DockItem[] = [
  { id: 'miksi', label: 'Miksi' },
  { id: 'mita-teemme', label: 'Mitä teemme' },
  { id: 'nain-se-toimii', label: 'Näin se toimii' },
  { id: 'crews', label: 'Crews' },
  { id: 'tyontekijoille', label: 'Työntekijöille' },
  { id: 'laatu', label: 'Laatu' },
  { id: 'meista', label: 'Meistä' },
  { id: 'pro', label: 'PRO' },
];

export function Company() {
  const root = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFonts();
  useReveal(root);
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, []);

  return <main ref={root} lang="fi" className="at co--light">
    <Hero headingRef={headingRef} />
    <Why />
    <WhatWeDo />
    <HowItWorks />
    <Crews />
    <Workers />
    <Quality />
    <About />
    <Pro />
    <Closing />
    <SectionDock items={DOCK_ITEMS} />
  </main>;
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

function Hero({ headingRef }: { headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  return <section className="at-hero" aria-labelledby="at-hero-title">
    <div className="at-hero__card">
      <img className="at-hero__fig at-hero__fig--l" src={`${IMG}/c07-pipo.webp`} alt="" />
      <img className="at-hero__fig at-hero__fig--r" src={`${IMG}/c02-lasit.webp`} alt="" />
      <div className="at-hero__inner">
        <p className="at-kicker">Get to Work</p>
        <h1 id="at-hero-title" ref={headingRef} tabIndex={-1} className="at-hero__title">
          <span>Mitä pitäisi</span> <span className="at-hero__accent">saada tehtyä?</span>
        </h1>
        <p className="at-hero__sub">Kerro, mitä haluat saada ratkaistuksi. Me laadimme suunnitelman, kokoamme tekijät ja huolehdimme toteutuksesta.</p>
        <div className="at-hero__btns">
          <a className="at-btn at-btn--pri at-btn--wide" href={ORDER_HREF}>Kerro tarpeesi ilmaiseksi</a>
          <a className="at-btn at-btn--soft at-btn--wide" href={WORK_HREF}>Ansaitse Get to Workissa</a>
        </div>
        <p className="at-hero__foot" lang="en">Better ways to get work done.<br />Better ways to get to work.</p>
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
        <p className="at-fix__k at-fix__k--blue">Get to Workissa</p>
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
        <p className="at-lead at-lead--on-blue" data-reveal>Yrityksillä on töitä, joihin omat kädet eivät riitä. Silti tekijöiden löytäminen on hidasta, laatu vaihtelee ja vastuu jää epäselväksi. Samaan aikaan moni haluaisi töihin, mutta ovi ei aukea.</p>
        <p className="at-lead at-lead--on-blue at-strong" data-reveal>Get to Work tekee töiden teettämisestä helpompaa ja työelämästä parempaa.</p>
      </div>
      <div className="at-media" data-reveal>
        <img className="at-media__img" src={`${IMG}/workspace.webp`} alt="Get to Workin tekijöitä saman pöydän ääressä." loading="lazy" />
        <Float className="at-float--tr" k="Uusi ehdotus" v="Varaston järjestely" big="2 pv" />
        <Pill className="at-pill--lime at-pill--ml" icon="bell" t="Uusi tarve saapui!" />
      </div>
    </div>
    <div className="at-wrap">
      <h3 className="at-h3" data-reveal>Näin ratkaisemme alan tutut ongelmat</h3>
      <Fixes />
    </div>
  </section>;
}

// --- Mitä teemme: mikä Get to Work on ja kaksi palvelumallia --------------------------------

const PILLARS = [
  { i: 'send', t: 'Helppo tilata', d: 'Yhtä vaivatonta kuin minkä tahansa digitaalisen palvelun ostaminen.' },
  { i: 'ok', t: 'Vastuu lopputuloksesta', d: 'Ammattimaisen palvelu- ja urakointiyrityksen ote.' },
  { i: 'users', t: 'Työyhteisö', d: 'Tiimit, joihin ihmiset haluavat kuulua.' },
];

type Area = { k: string; d: string; i: string; items: string[]; img?: string; pos?: string; role?: string };
const AREAS_NOW: Area[] = [
  { k: 'Siivous ja ylläpito', role: 'Siivouksen ammattilainen', i: 'drop', img: 'c06-luumu', d: 'Pidän tilat puhtaina, ettei sinun tarvitse ajatella siivousta lainkaan.', items: ['Toimitilasiivous', 'Rakennussiivous', 'Muuttosiivous'] },
  { k: 'Henkilöstö', role: 'Joustava tekijä', i: 'users', img: 'c04-vaalea', d: 'Hyppään mukaan, kun omat kädet eivät riitä, tunniksi tai kuukausiksi.', items: ['Vuokratyö', 'Sijaisuudet', 'Kausityöt'] },
  { k: 'Varasto ja logistiikka', role: 'Logistiikan osaaja', i: 'box', img: 'c07-pipo', d: 'Saan varaston järjestykseen ja saldot täsmäämään ennen sesonkia.', items: ['Inventointi', 'Keräily', 'Palautukset'] },
  { k: 'Tapahtumat', role: 'Tapahtuma-avustaja', i: 'calendar', img: 'c08-pinkki', d: 'Osasto pystyyn, vieraat oikeaan paikkaan ja purku samana iltana.', items: ['Tapahtuma-avustus', 'Messut', 'Opastus'] },
  { k: 'Web ja verkkokaupat', role: 'Verkkosuunnittelija', i: 'monitor', img: 'c02-lasit', d: 'Teen sivut ja verkkokaupat, jotka tuovat yhteydenottoja ja myyntiä.', items: ['Kotisivut', 'Verkkokaupat', 'Laskeutumissivut'] },
  { k: 'Some', role: 'Somesisältöjen tekijä', i: 'sparkle', img: 'c05-punakihara', d: 'Pidän somesi elävänä säännöllisesti ja teidän omalla äänellänne.', items: ['Somesisällöt', 'Yhteisönhallinta', 'Lyhytvideot'] },
  { k: 'Mainonta ja kampanjat', role: 'Markkinoinnin asiantuntija', i: 'trend', img: 'moment-sketch', pos: '70% 30%', d: 'Suunnittelen kampanjat, jotka tavoittavat oikeat ostajat.', items: ['Somemainonta', 'Kampanjat', 'Markkinoinnin ulkoistus'] },
  { k: 'Video ja valokuvaus', role: 'Kuvaaja', i: 'camera', img: 'cover-table', pos: '50% 35%', d: 'Kuvaan ja editoin, niin palvelusi näyttää siltä kuin sen pitää.', items: ['Yritysvideot', 'Tuotekuvaus', 'Tapahtumakuvaus'] },
];
const AREAS_SOON: Area[] = [
  { k: 'Kiinteistö ja korjaus', i: 'tool', d: 'Huolto, pienkorjaukset ja asennukset.', items: ['Kiinteistöhuolto', 'Pienkorjaukset', 'Maalaus'] },
  { k: 'Muutot', i: 'truck', d: 'Toimistomuutot alusta loppuun.', items: ['Toimistomuutot', 'Kalusteiden kokoaminen', 'Kierrätys'] },
  { k: 'Design ja sisältö', i: 'layers', d: 'Ilme, tekstit ja käännökset.', items: ['Graafinen suunnittelu', 'Tekstit', 'Käännökset'] },
  { k: 'Liiketoiminta', i: 'doc', d: 'Myynti ja hallinto avuksi kasvuun.', items: ['Myynti', 'Projektinhallinta', 'Kirjanpito'] },
  { k: 'IT ja teknologia', i: 'zap', d: 'Tuki, integraatiot ja tekoälyratkaisut.', items: ['IT-tuki', 'Integraatiot', 'Tekoälyratkaisut'] },
];
const FILTERS = [['all', 'Kaikki'], ['now', 'Nyt'], ['soon', 'Tulossa']] as const;
const orderHref = (item: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(`Työtilaus: ${item}`)}`;

function AreaCard({ a, now, n }: { a: Area; now: boolean; n: number }) {
  return <div className={`at-svccard${now ? '' : ' at-svccard--soon'}`} style={v('--i', n)}>
    {now && a.img
      ? <span className="at-svccard__img"><img src={`${IMG}/${a.img}.webp`} alt="" loading="lazy" style={a.pos ? { objectPosition: a.pos, height: '100%' } : undefined} /></span>
      : <span className="at-svccard__ph" aria-hidden="true"><Icon n={a.i} /></span>}
    <span className="at-svccard__body">
      <span className="at-svccard__k">{a.k}</span>
      <span className="at-svccard__top">
        {now && a.role
          ? <a className="at-svccard__name" href={orderHref(a.role)}>{a.role}</a>
          : <b>{now ? a.k : 'Uusia osaajia'}</b>}
        {!now && <span className="at-svccard__tag">Tulossa</span>}
      </span>
      {now ? <q>{a.d}</q> : <small>{a.d}</small>}
      <span className="at-svccard__items">
        {a.items.map(x => now
          ? <a key={x} href={orderHref(x)}>{x}<span aria-hidden="true">→</span></a>
          : <span key={x}>{x}</span>)}
      </span>
    </span>
  </div>;
}

/** Palvelualueet: haku ja suodatus. Toimivat palvelut tilattavissa suoraan, tulevat ilman henkilökuvia. */
function Services() {
  const [q, setQ] = useState('');
  const [f, setF] = useState<'all' | 'now' | 'soon'>('all');
  const needle = q.trim().toLowerCase();
  const match = (a: Area) => !needle || [a.k, a.d, a.role ?? '', ...a.items].some(x => x.toLowerCase().includes(needle));
  const now = f === 'soon' ? [] : AREAS_NOW.filter(match);
  const soon = f === 'now' ? [] : AREAS_SOON.filter(match);
  return <div className="at-svc" data-reveal>
    <div className="at-svc__bar">
      <label className="at-svc__search">
        <Icon n="search" />
        <span className="at-sr">Hae osaajaa tai palvelua</span>
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Hae osaajaa tai palvelua, esim. kuvaaja" />
      </label>
      <div className="at-svc__filters" role="group" aria-label="Suodata osaajia">
        {FILTERS.map(([k, t]) => <button key={k} type="button" aria-pressed={f === k} className={`at-svc__f${f === k ? ' is-on' : ''}`} onClick={() => setF(k)}>{t}</button>)}
      </div>
    </div>
    <p className="at-svc__count" aria-live="polite">{now.length} osaajaa{soon.length ? `, ${soon.length} aluetta tulossa` : ''} · kuvitetut esimerkkiprofiilit</p>
    {now.length > 0 && <div className="at-listbox at-svc__grid">
      {now.map((a, n) => <AreaCard key={a.k} a={a} now n={n} />)}
    </div>}
    {soon.length > 0 && <>
      <p className="at-svc__sub">Tulossa: uusia osaajia</p>
      <div className="at-svc__grid at-svc__grid--soon">
        {soon.map((a, n) => <AreaCard key={a.k} a={a} now={false} n={n} />)}
      </div>
    </>}
    {!now.length && !soon.length && <div className="at-svc__empty">
      <p><b>Ei suoraa osumaa.</b> Kerro ongelmasi, niin tekoäly selvittää, kuka sen ratkaisee.</p>
      <a className="at-btn at-btn--pri" href={ORDER_HREF}>Kerro ongelmasi</a>
    </div>}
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
      <p className="at-note" data-reveal><b>Emme ole perinteinen henkilöstövuokraus, rekrytointipalvelu tai avoin keikka-alusta.</b> Työt tekevät omat Crew-tiimimme ja vahvistetut kumppanit, siivouksesta ja henkilöstöpalveluista verkkosivuihin, someen ja videoon.</p>

      <h3 className="at-h3 at-ink" data-reveal>Nämä ihmiset saavat sen tehtyä</h3>
      <p className="at-lead" data-reveal>Get to Workin tekijät osaavat asiansa ja tuovat ratkaisun mukanaan. Valitse osaaja tai palvelu suoraan, tai kerro ongelmasi, niin tekoäly kokoaa sopivat tekijät. Uusia osaajia tulee koko ajan.</p>
      <Services />
    </div>
  </section>;
}

// --- Näin se toimii: tekoälyavustaja ja työn vaativuus -------------------------------------

const STEPS = [
  { t: 'Kerro ongelmasi', d: 'Omin sanoin, kirjoittamalla tai puhumalla. Sinun ei tarvitse tietää, mitä tarvitset. Kertominen on maksutonta.' },
  { t: 'Tekoäly selvittää tarpeen', d: 'Avustaja kysyy olennaiset kysymykset, pyytää tarvittaessa kuvia ja päättelee, mitä ratkaisu vaatii.' },
  { t: 'Saat suunnitelman ja ehdotuksen', d: 'Suora lista siitä, mitä tehdään ja missä järjestyksessä, sekä tekijät, aikataulu ja hinta.' },
  { t: 'Hyväksy, ja työ alkaa sovitusti', d: 'Voit myös pyytää muutoksia tai hylätä ehdotuksen. Maksat vasta, kun olet hyväksynyt työn.' },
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
  { k: 'Standard', fill: 1, d: 'Selkeästi määriteltävä ja vakioitava työ.', ex: 'Hyllytys, siivous, tapahtuma-avustus', who: [['c07-pipo', 'Rookie'], ['c04-vaalea', 'Crew Member']] },
  { k: 'Professional', fill: 2, d: 'Ammattitaitoa ja varmennettua osaamista vaativa työ.', ex: 'Verkkosivut, somemainonta, tuotekuvaus, rakennussiivous', who: [['c05-punakihara', 'Professional'], ['c04-vaalea', 'Crew Member']] },
  { k: 'Complex', fill: 3, d: 'Vaativa työ tai urakka, jonka asiantuntija suunnittelee.', ex: 'Markkinoinnin ulkoistus, verkkokaupan uudistus, laaja urakka', who: [['c02-lasit', 'Asiantuntija'], ['c06-luumu', 'Crew Leader'], ['c08-pinkki', 'Tiimi']] },
] as const;

function Levels() {
  const [ref, on] = useVisible<HTMLDivElement>(0.4);
  const [i, pick] = useCycle(LEVELS.length, 4200, on);
  const l = LEVELS[i];
  return <div ref={ref} className="at-levels" data-reveal>
    <div className="at-levels__tabs" role="tablist" aria-label="Työn vaativuus">
      {LEVELS.map((x, n) => <button key={x.k} type="button" role="tab" aria-selected={i === n} lang="en"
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
          {l.who.map(([c, r], n) => <span key={r} className="at-levels__face" style={v('--i', n)}><Face c={c} /><small lang={r === 'Asiantuntija' || r === 'Tiimi' ? 'fi' : 'en'}>{r}</small></span>)}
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
          <p className="at-lead" data-reveal>Kerro avustajallemme, mitä haluat saada ratkaistuksi. Se selvittää, mitä oikeasti tarvitset, ja tekee suunnitelman, jonka voit hyväksyä, muuttaa tai hylätä.</p>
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
        <p><b>Tekoäly toimii tiukoissa raameissa.</b> Se ei lupaa töitä, hintoja tai aikatauluja, joita emme pysty toteuttamaan. Vaativat ja epäselvät työt siirtyvät aina asiantuntijalle.</p>
      </div>

      <h3 className="at-h3 at-ink" data-reveal>Oikea tekijä työn vaativuuden mukaan</h3>
      <Levels />
      <p className="at-note" data-reveal><b>Kokematonta tekijää ei lähetetä yksin työhön, joka vaatii ammattilaisen osaamista.</b> Uudet tekijät aloittavat kokeneiden rinnalla.</p>
    </div>
  </section>;
}

// --- Our Crews ---------------------------------------------------------------------------

const CREWS = [
  { k: 'Cleaning Crew', icon: 'drop', faces: ['c04-vaalea', 'c06-luumu', 'c05-punakihara'], jobs: ['Toimitilasiivous', 'Rakennussiivous', 'Ylläpitosiivous'] },
  { k: 'Logistics Crew', icon: 'box', faces: ['c07-pipo', 'c05-punakihara', 'c04-vaalea'], jobs: ['Varaston järjestely ja inventointi', 'Palautusten käsittely', 'Kampanjan hyllytys'] },
  { k: 'Event Crew', icon: 'calendar', faces: ['c08-pinkki', 'c07-pipo', 'c06-luumu'], jobs: ['Messuosaston pystytys ja purku', 'Tapahtuma-avustajat', 'Opastus'] },
  { k: 'Web Crew', icon: 'monitor', faces: ['c02-lasit', 'c08-pinkki', 'c04-vaalea'], jobs: ['Kotisivut', 'Verkkokaupat', 'Laskeutumissivut'] },
  { k: 'Content Crew', icon: 'sparkle', faces: ['c05-punakihara', 'c07-pipo', 'c02-lasit'], jobs: ['Somesisällöt', 'Lyhytvideot', 'Yhteisönhallinta'] },
  { k: 'Media Crew', icon: 'camera', faces: ['c06-luumu', 'c02-lasit', 'c08-pinkki'], jobs: ['Yritysvideot', 'Tuotekuvaus', 'Tapahtumakuvaus'] },
  { k: 'Marketing Crew', icon: 'trend', faces: ['c04-vaalea', 'c06-luumu', 'c07-pipo'], jobs: ['Kampanjat', 'Somemainonta', 'Markkinoinnin ulkoistus'] },
];

const SUPPORT = ['Asiakashankinta', 'Teknologia', 'Hallinto', 'Koulutus', 'Laskutus', 'Laadunhallinta'];

function Crews() {
  const [ref, on] = useVisible<HTMLDivElement>(0.4);
  const [i, pick] = useCycle(CREWS.length, 3600, on);
  const c = CREWS[i];
  const [sRef, sIn] = useInView<HTMLDivElement>(0.5);
  return <section id="crews" className="at-band" aria-labelledby="at-crews-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" lang="en" data-reveal>Our Crews</p>
      <h2 id="at-crews-title" className="at-h2 at-ink" data-reveal>Pienet tiimit. Iso vastuu.</h2>
      <p className="at-lead" data-reveal>Get to Work rakentuu pienistä, itsenäisistä ja ammattitaitoisista tiimeistä, joita kutsumme Creweiksi. Ne toimivat kuin pienten yritysten verkosto yhden yrityksen sisällä: omat nimet, vastuuhenkilöt, erikoisosaaminen ja tavoitteet. Siivouksesta ja logistiikasta verkkosivuihin, someen ja videoon.</p>

      <div ref={ref} data-reveal>
        <div className="at-tabs" role="tablist" aria-label="Crewit">
          {CREWS.map((x, n) => <button key={x.k} type="button" role="tab" aria-selected={i === n} lang="en"
            className={`at-tab${i === n ? ' is-on' : ''}`} onClick={() => pick(n)}>
            <Icon n={x.icon} />{x.k}
          </button>)}
        </div>
        <div key={i} className="at-crew" role="tabpanel">
          <div className="at-crew__faces" aria-hidden="true">
            {c.faces.map(f => <Face key={f} c={f} className="at-crew__face" />)}
            <span className="at-crew__plus">+</span>
          </div>
          <div>
            <p className="at-crew__tag">Crew-profiili · esimerkki</p>
            <p className="at-crew__name" lang="en">{c.k}</p>
            <div className="at-crew__jobs">{c.jobs.map((j, n) => <span key={j} style={v('--i', n)}>{j}</span>)}</div>
          </div>
          <div className="at-crew__meta">
            <span><Icon n="users" />Crew Leader ja 3–6 tekijää</span>
            <span><Icon n="star" />Arviot jokaisesta työstä</span>
          </div>
        </div>
      </div>
      <p className="at-note" data-reveal>Crewit ovat rakenteilla, ja kortit ovat esimerkkejä.</p>

      <div className="at-tiles">
        <div ref={sRef} className={`at-tile at-tile--wide${sIn ? ' is-in' : ''}`} data-reveal>
          <p className="at-tile__k">Me hoidamme loput</p>
          <p className="at-tile__t">Tiimit keskittyvät työhön. Get to Work tarjoaa kaiken muun.</p>
          <div className="at-tile__chips">{SUPPORT.map((s, n) => <span key={s} style={v('--i', n)}><Check />{s}</span>)}</div>
        </div>
        <div className="at-tile" data-reveal style={d(1)}>
          <p className="at-tile__k">Perusta oma Crew</p>
          <p className="at-tile__t">Ystävien tai entisten työkavereiden kanssa, kun osaaminen ja soveltuvuus on varmistettu.</p>
        </div>
        <div className="at-tile at-tile--blue" data-reveal style={d(2)}>
          <p className="at-tile__k">Yrittäjämäistä työtä</p>
          <p className="at-tile__t">Ilman, että jokaisen tarvitsee perustaa oma yritys.</p>
        </div>
      </div>
      <p className="at-note" data-reveal>Henkilöstöpalvelut ja erikoistuneet yritykset, kuten markkinointi- ja mediatoimistot, täydentävät Crewejä kumppaneina. <a className="at-link" href={PARTNER_HREF}>Kumppaniksi <span aria-hidden="true">→</span></a></p>
    </div>
  </section>;
}

// --- Työntekijöille (sininen osio) ja urapolku ----------------------------------------------

const PERKS = [
  'Nopea ja matala kynnys työelämään',
  'Opit kokeneilta ammattilaisilta',
  'Koulutusta ja ammatillista kehittymistä',
  'Työskentelet tutussa tiimissä',
  'Reilu palkkaus',
  'Mahdollisuus pitkäaikaiseen työsuhteeseen',
  'Etenemistä vastuullisempiin tehtäviin',
  'Voit rakentaa ja johtaa omaa Crew-tiimiä',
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
        <p className="at-kicker" lang="en" data-reveal>Get to Work</p>
        <h2 id="at-workers-title" className="at-h2" data-reveal>Paikka, jossa halutaan olla töissä.</h2>
        <p className="at-lead at-lead--on-blue" data-reveal>Henkilöstövuokrauksessa moni tuntee olevansa vain lainassa. Get to Workissa kuulut yhteisöön, jolla on oma identiteetti, kulttuuri ja yhteiset tavoitteet.</p>
        <ul className="at-ticks" data-reveal>
          {PERKS.map(p => <li key={p}><Check />{p}</li>)}
        </ul>
        <p className="at-lead at-lead--on-blue" data-reveal>Get to Work on paikka myös kokeneille ammattilaisille, ei vain ensimmäistä työpaikkaa etsiville.</p>
        <a className="at-btn at-btn--white" href={WORK_HREF} data-reveal>Ansaitse Get to Workissa <span aria-hidden="true">→</span></a>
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
  { i: 'euro', t: 'Hinta ennen aloitusta', d: 'Saat läpinäkyvän ehdotuksen ennen työtä, ja maksat vasta, kun olet hyväksynyt työn.' },
  { i: 'shield', t: 'Varmennettu osaaminen', d: 'Tehtäväkohtaiset pätevyysvaatimukset sekä tarvittavat luvat ja vakuutukset.' },
  { i: 'star', t: 'Yhteiset standardit', d: 'Koulutus, laadunvalvonta ja arviot jokaisesta työstä.' },
  { i: 'users', t: 'Tutut tekijät ja varahenkilöt', d: 'Pysyvät tiimit, ja jos joku estyy, tilalle tulee varahenkilö.' },
  { i: 'doc', t: 'Yksi vastuullinen kumppani', d: 'PRO-palvelussa Get to Work vastaa työnjohdosta ja lopputuloksesta. Vastuut sovitaan ennen aloitusta.' },
  { i: 'ok', t: 'Ihminen vastaa', d: 'Tekoäly auttaa päätöksissä, mutta ihmiset vastaavat ammattitaidosta, turvallisuudesta ja laadusta.' },
];

const SKILLS = [['Rakennussiivous', 92], ['Ylläpitosiivous', 80], ['Perehdyttäminen', 64]] as const;

function Profile() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return <div ref={ref} className={`at-profile${inView ? ' is-in' : ''}`} data-reveal>
    <img className="at-profile__img" src={`${IMG}/cover-newcomer.webp`} alt="" loading="lazy" />
    <div>
      <p className="at-profile__tag">Osaamisprofiili · esimerkki</p>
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
  { i: 'zap', t: 'Työn määrittely ja hinnoittelu', d: 'Tekoäly tekee tarpeesta selkeän ehdotuksen.' },
  { i: 'users', t: 'Osaaminen ja resurssit', d: 'Oikeat tekijät oikeisiin töihin.' },
  { i: 'star', t: 'Vakioitu laatu', d: 'Samat standardit joka työssä.' },
  { i: 'heart', t: 'Sitoutunut yhteisö', d: 'Tekijät, jotka haluavat jäädä ja kehittyä.' },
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
        <p className="at-lead" data-reveal>Kilpailuetumme ei perustu halvimpiin tekijöihin, vaan siihen, että oikeat ihmiset tekevät oikeat työt.</p>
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
      <h3 className="at-h3 at-ink" data-reveal>Automatisoimme kaiken vastuun ympärillä. Emme vastuuta.</h3>
      <p className="at-lead" data-reveal>Tekoäly hoitaa mahdollisimman suuren osan hallinnosta, jotta ihmiset voivat keskittyä työhön ja kehittymiseen.</p>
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

function About() {
  return <section id="meista" className="at-band at-band--tint" aria-labelledby="at-about-title">
    <div className="at-wrap">
      <p className="at-kicker at-kicker--blue" data-reveal>Meistä</p>
      <h2 id="at-about-title" className="at-h2 at-ink" data-reveal>Yhtä hyvä asiakkaille ja tekijöille.</h2>
      <p className="at-lead" data-reveal>Rakennamme yritystä, joka palvelee yhtä hyvin asiakkaita kuin työntekijöitä. Asiakkaille tarjoamme helpon ja luotettavan tavan saada työt tehtyä. Työntekijöille tarjoamme nopean pääsyn työelämään ja mahdollisuuden rakentaa pitkäaikainen ura.</p>
      <Dual />
      <figure className="at-wide" data-reveal>
        <img src={`${IMG}/street.webp`} alt="Get to Workin tekijöitä kadulla toimiston edessä." loading="lazy" />
      </figure>
      <div className="at-mv at-mv--3">
        <div className="at-mv__card" data-reveal><p className="at-kicker at-kicker--blue">Missio</p><p>Tehdä töiden teettämisestä ja töihin pääsemisestä mahdollisimman helppoa.</p></div>
        <div className="at-mv__card at-mv__card--blue" data-reveal style={d(1)}><p className="at-kicker">Visio</p><p>Yritysten tarpeet ja ihmisten osaaminen löytävät toisensa yhdellä viestillä.</p></div>
        <div className="at-mv__card" data-reveal style={d(2)}><p className="at-kicker at-kicker--blue">Kulttuuri</p><p>Ei vain paikka, josta saa töitä, vaan paikka, jossa halutaan olla töissä.</p></div>
      </div>
      <p className="at-tagline at-tagline--center" data-reveal>Tekoäly on mahdollistaja. Ihmiset ovat pääosassa.</p>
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
      <p className="at-kicker" lang="en" data-reveal>Get to Work PRO</p>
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
      <a className="at-btn at-btn--white" href={PRO_HREF} data-reveal>Kysy PRO:sta <span aria-hidden="true">→</span></a>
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
          <a className="at-btn at-btn--soft at-btn--wide" href={WORK_HREF}>Ansaitse Get to Workissa</a>
        </div>
        <p className="at-hero__foot" lang="en">Prompt to done.</p>
      </div>
    </div>
  </section>;
}
