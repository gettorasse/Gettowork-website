// Kirjoittaa jokaiselle osoitteelle oman HTML-tiedoston, jossa on sivun teksti valmiina sekä oma
// otsikko ja kuvaus. Näin sivun voivat lukea myös lukijat, jotka eivät aja JavaScriptiä
// (ChatGPT, hakukoneet, linkkien esikatselut). React korvaa tekstiversion heti latautuessaan,
// joten kävijän näkymä ei muutu.
//
// Ajetaan rakennusvaiheessa `vite build` -komennon jälkeen (package.json: build).
// HUOM: kun sivujen tekstit muuttuvat, päivitä ne myös tänne.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://gettowork.fi';
// Yhteyssähköposti luetaan samasta paikasta kuin sovellus käyttää (content.ts), ettei sitä tarvitse toistaa.
const contentSrc = readFileSync(new URL('../src/restart-score/content.ts', import.meta.url), 'utf8');
const EMAIL = (contentSrc.match(/CONTACT_EMAIL\s*=\s*'([^']+)'/) || [])[1];
if (!EMAIL) throw new Error('static-pages: CONTACT_EMAIL puuttuu content.ts:stä');
const dist = new URL('../dist/', import.meta.url);
const template = readFileSync(new URL('index.html', dist), 'utf8');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = items => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
const nav = `<nav aria-label="Sivut"><ul>
<li><a href="/">Yrittäjätesti</a></li>
<li><a href="/tietoa">Tietoa yrityksestä</a></li>
<li><a href="/kysely">Tietoa testistä</a></li>
<li><a href="/tietosuoja">Tietosuojaseloste</a></li>
</ul></nav>`;
const footer = `<footer><p>© 2026 Gettowork Oy · Y-tunnus 3196576-1 · Espoo, Suomi</p>
<p>Yhteystiedot: <a href="mailto:${EMAIL}">${EMAIL}</a> · <a href="tel:+358442361914">044 236 1914</a></p></footer>`;

const PAGES = [
  {
    path: '/',
    title: 'Yrittäjätesti: Pyöritätkö sinä yritystä vai pyörittääkö se sinua? · Get to Work',
    description: 'Pyöritätkö sinä yritystä, vai pyörittääkö se sinua? Testaa, minkälainen yrittäjä sinä olet. Yrittäjätesti vie noin 10 minuuttia: löydät syyt ja näet, mitä sinun kannattaa parantaa ja mihin keskittyä.',
    body: `<h1>Pyöritätkö sinä yritystä, vai pyörittääkö se sinua?</h1>
<p>Testaa, minkälainen yrittäjä sinä olet. Löydät syyt, miksi kiire ei lopu, ja näet, mitä sinun kannattaa parantaa ja mihin keskittyä.</p>
${list(['Miksi kiire ei lopu?', 'Onko hinnoittelu kohdallaan?', 'Mistä seuraavat asiakkaat?', 'Mihin aikani oikeasti menee?'])}
<p>Yrittäjätestissä on 72 lyhyttä väittämää 12 osa-alueelta. Testi vie noin 10 minuuttia, ja tuloksen näet heti: pisteet, tasosi ja yrittäjätyyppisi. <a href="/kysely">Lue lisää testistä</a>.</p>
<p>Get to Work tekee työn tekemisestä helpompaa. <a href="/tietoa">Tietoa yrityksestä</a>.</p>`,
  },
  {
    path: '/tietoa',
    title: 'Tietoa yrityksestä · Get to Work',
    description: 'Get to Work yhdistää keikka-alustan helppouden, henkilöstöpalvelun poolin ja urakoitsijan vastuun. Kerro tarve: Get to Work kokoaa siihen yhden tekijän tai kokonaisen Crew\'n.',
    body: `<p>Get to Work</p>
<h1>Mitä pitäisi saada tehtyä?</h1>
<p>Kerro tarve. Get to Work pilkkoo työn osiin ja kokoaa siihen oikeat ihmiset: yhden tekijän tai kokonaisen Crew'n.</p>
<p><a href="/yrityksille">Yrityksille</a> · <a href="/tekijoille">Tekijöille</a></p>
<p lang="en">Better ways to get work done. Better ways to get to work.</p>

<h2>Get to Work PRO (kehitteillä): kumppani, ei vain tekijöitä.</h2>
<p>Oma vastuuhenkilö, useampi Crew ja kuukausiraportti yhdellä sopimuksella.</p>

<h2>Kerro tarpeesi sekunneissa</h2>
<ol><li>Kerro, mitä pitää saada tehtyä</li><li>Saat suunnitelman ja hinnan</li><li>Yksi tekijä tai Crew hoitaa homman</li></ol>
<p><a href="mailto:${EMAIL}?subject=Ty%C3%B6tilaus">Kerro tarpeesi</a></p>

<h2>Katso, mitä Get to Workissa saadaan tehtyä</h2>
<p>Esimerkkejä: toimiston loppusiivous, 30 000 ruuvin lajittelu, messuosaston pystytys, uudet kotisivut, somemainoskampanja ja yritysvideo.</p>

<h2>Turvaa ja reiluutta molemmille</h2>
${list(['Maksu turvassa: maksu vapautuu, kun työ on kuitattu.', 'Varmennetut tekijät ja arviot.', 'Reilu hinta ja vakuutus.'])}

<h2>Ala tienata Get to Workissa</h2>
<p>Aloita yksittäisistä tehtävistä ja kasva Crew'n jäseneksi. Hyvät tiimit syntyvät tehdystä työstä, ja asiakas voi tilata ne uudelleen. <a href="/tekijoille">Tekijöille</a></p>

<h2>Get to Workin visio</h2>
${list(['Kerro ongelma. Saat ratkaisun.', 'Ei tehdä mitään yksin.', 'Enemmän kuin keikkojen välitys.'])}
<p>Prompt to done.</p>`,
  },
  {
    path: '/yrityksille',
    title: 'Yrityksille · Get to Work',
    description: 'Get to Work yhdistää keikka-alustan helppouden, henkilöstöpalvelun poolin ja urakoitsijan vastuun. Kerro tarpeesi tekoälylle: se pilkkoo työn ja kokoaa siihen yhden tekijän tai kokonaisen Crew\'n.',
    body: `<p>Get to Work</p>
<h1>Mitä pitäisi saada tehtyä?</h1>
<p>Kerro tarpeesi tekoälylle. Se pilkkoo työn osiin ja kokoaa siihen oikeat ihmiset: yhden tekijän tai kokonaisen Crew'n.</p>
<p><a href="mailto:${EMAIL}?subject=Ty%C3%B6tilaus">Kerro tarpeesi ilmaiseksi</a> · <a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin">Ala tienata Get to Workissa</a></p>
<p>Kehitämme Get to Workia parhaillaan. Ensimmäiset työt toteutamme yhdessä kumppaniyritystemme kanssa.</p>
<p lang="en">Better ways to get work done. Better ways to get to work.</p>

<h2>Työtä on. Tekijöitä on. Ne eivät vain löydä toisiaan.</h2>
<p>Yrityksillä on töitä, joihin omat kädet eivät riitä. Keikka-alustalla tekijä jää yksin, henkilöstöfirma myy tunteja ja urakoitsija on hidas. Samaan aikaan moni osaava ihminen haluaisi töihin, mutta ovi ei aukea. Get to Work yhdistää keikka-alustan helppouden, henkilöstöpalvelun poolin ja urakoitsijan vastuun.</p>

<h2>Kerro ongelma. Saat ratkaisun.</h2>
<p><strong>Et tilaa ihmisiä. Tilaat ratkaisun.</strong></p>
${list(['Helppo kuin keikka-alusta: kerro tarve, tekoäly hoitaa loput.', 'Pooli kuin henkilöstöpalvelu: osaajat yrityksistä, henkilöstöpalveluista ja freelancereista samassa joukossa.', 'Vastuu kuin urakoitsijalla: kiinteä hinta, eteneminen livenä ja homma hoidetaan loppuun.'])}
<p>Ei tehdä mitään yksin. Pieni tarve saa yhden tekijän, isompi kokonaisen Crew'n. Hyvät tiimit pysyvät koossa, ja ne voi tilata uudelleen.</p>
<h3>Nämä ihmiset saavat sen tehtyä</h3>
<p>Meillä ihmiset ovat lahjakkaita, ja moni osaa enemmän kuin yhden asian: kuvaaja voi pestä ikkunat ja verkkosuunnittelija olla loistava myyjä.</p>

<h2 lang="en">Prompt. Plan. Done.</h2>
<p>Get to Workin etuovi on tekoäly, jolle voit puhua. Se tekee tarpeestasi suunnitelman ja kokoaa siihen oikeat ihmiset.</p>
<ol>
<li><strong>Kerro tarve.</strong> Puhu tai kirjoita omin sanoin. Kertominen on maksutonta.</li>
<li><strong>Tekoäly analysoi ja pilkkoo.</strong> Se kysyy tarkennukset, katsoo kuvat ja pilkkoo työn tehtäviksi ja vuoroiksi.</li>
<li><strong>Yksi tekijä tai Crew.</strong> Pieni tarve menee tehtävälistalle, josta tekijät tarjoavat. Isompi kokonaisuus saa oman Crew'n.</li>
<li><strong>Toteutus livenä.</strong> Näet, kuka on paikalla ja mitä on tehty. Maksu vapautuu, kun työ on kuitattu.</li>
</ol>
<p>Sisäinen pro-tiimi valvoo jokaista työtä: se tarkistaa tarjoukset, hyväksyy kokoonpanot ja auttaa läpiviennissä. Tekoälyavustajaa kehitetään parhaillaan.</p>
<h3>Kolme tapaa saada työ tehtyä</h3>
${list(['Tehtävä: yksi tekijä nopeasti. Tekijät tarjoavat, sinä valitset.', "Crew: kokonainen tiimi isompaan työhön. Me kokoamme sen puolestasi.", 'PRO: jatkuva yhteistyö, jossa olemme mukana suunnittelusta laatuun.'])}

<h2>Jokainen projekti jättää jälkeensä porukan.</h2>
<p>Kun ihmiset tekevät projektin yhdessä, heistä syntyy Crew, ja tekoäly antaa sille nimen. Jos yhteistyö toimii, asiakas voi tilata saman porukan uudelleen. Crewit ovat kehitteillä.</p>
<p>Yritykset voivat tuoda pooliin omaa väkeään: henkilöstöpalvelut, freelancerit ja yritykset, joilla on vapaata osaamista. <a href="mailto:${EMAIL}?subject=Kumppaniksi">Kumppaniksi</a></p>

<h2>Ala tienata Get to Workissa.</h2>
<p>Aloitat yksittäisistä tehtävistä yhtä helposti kuin keikka-alustalla. Hyvät tekijät kutsutaan Creweihin, ja keikoista tulee yhteisö, joka tuntuu työpaikalta.</p>
${list(['Ala tienata heti, ilman omaa yritystä', 'Me hoidetaan paperit: Y-tunnus, laskutuspalvelu tai työsuhde', 'Reilun hinnan pohja: ei kilpailua halvimmasta', 'Maksu turvassa ja vakuutus mukana', 'Profiili näyttää kaikki taitosi', 'Tutut tiimit, joiden kanssa olet onnistunut', 'Polku vastuuseen: Crew Leaderiksi asti'])}
<p><a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin">Ilmoittaudu tekijäksi</a></p>

<h2>Oikea ihminen oikeaan tehtävään.</h2>
${list(['Reilun hinnan pohja', 'Maksu turvassa', 'Vakuutus mukana', 'Varmennettu profiili', 'Ihminen päättää: pro-tiimi hyväksyy, ketkä työhön valitaan', 'Lupaus pidetään'])}
<p>Neljä osaa, joista Get to Work muodostuu: tekoäly etuovena, yhteinen pooli, automaattiset Crewit ja urakoitsijan vastuu.</p>

<h2>Enemmän kuin keikkojen välitys.</h2>
<p>Oman työn tai yrityksen luominen on nykyään vaikeaa. Get to Work on väliporras ja paikka lahjakkaille ihmisille. Crewin kautta voit tarjota osaamistasi palveluna turvallisesti.</p>
<p><strong>Homma hoidetaan. Se on lupauksemme.</strong> Ei tehdä mitään yksin.</p>

<h2>Get to Work PRO (kehitteillä): kun tarvitset kumppanin, et vain tekijöitä.</h2>
<p>Laajempaa ja jatkuvaa yhteistyötä: oma vastuuhenkilö, yhteinen suunnitelma, työnjohto, useampi Crew, raportointi ja yksi sopimus.</p>

<h2>Selitä tarpeesi. Get to Work saa sen tehtyä.</h2>
<p><a href="mailto:${EMAIL}?subject=Ty%C3%B6tilaus">Kerro tarpeesi ilmaiseksi</a> · <a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin">Ala tienata Get to Workissa</a></p>
<p>Prompt to done.</p>`,
  },
  {
    path: '/tekijoille',
    title: 'Tekijöille · Get to Work',
    description: 'Ala tienata Get to Workissa: aloita yksittäisistä tehtävistä, kasva Crew\'n jäseneksi. Me hoidetaan paperit, sinä hoidat homman.',
    body: `<p>Tekijöille</p>
<h1>Ala tienata Get to Workissa.</h1>
<p>Aloita yksittäisistä tehtävistä, kasva Crew'n jäseneksi. Me hoidetaan paperit, sinä hoidat homman.</p>
<p><a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin">Ilmoittaudu tekijäksi</a></p>
<p>Kokoamme parhaillaan ensimmäisiä tekijöitä ja Crewejä.</p>
${list(['Ala tienata heti, ilman omaa yritystä', 'Me hoidetaan paperit: Y-tunnus, laskutuspalvelu tai työsuhde', 'Reilun hinnan pohja: ei kilpailua halvimmasta', 'Maksu turvassa ja vakuutus mukana', 'Profiili näyttää kaikki taitosi', 'Tutut tiimit, joiden kanssa olet onnistunut', 'Polku vastuuseen: Crew Leaderiksi asti'])}
<h2>Jokainen projekti jättää jälkeensä porukan.</h2>
<p>Kun ihmiset tekevät projektin yhdessä, heistä syntyy Crew, ja tekoäly antaa sille nimen. Jos yhteistyö toimii, asiakas voi tilata saman porukan uudelleen.</p>
<h2>Enemmän kuin keikkojen välitys.</h2>
<p>Oman työn tai yrityksen luominen on nykyään vaikeaa. Get to Work on väliporras ja paikka lahjakkaille ihmisille. Me varmistamme laadun ja tuomme näkyvyyden.</p>
<p><strong>Homma hoidetaan. Se on lupauksemme.</strong> Ei tehdä mitään yksin.</p>`,
  },
  {
    path: '/kysely',
    title: 'Tietoa testistä · Get to Work',
    description: 'Yrittäjätesti: voisiko ongelmat johtua sinusta? Löydä syyt ja se, mihin keskittyä. 12 osa-aluetta, 72 väittämää, noin 10 minuuttia. Kolme tasoa: Itsensätyöllistäjä, Pyörittäjä ja Omistaja.',
    body: `<p>Yrittäjätesti</p>
<h1>Minkälainen yrittäjä olet?</h1>
<p>72 lyhyttä väittämää yrityksesi arjesta. Saat pisteet, tasosi, yrittäjätyyppisi ja tiedon siitä, mistä kannattaa aloittaa.</p>
<p>12 osa-aluetta · 72 väittämää · noin 10 minuuttia · tulos heti</p>
<h2>Kolme tasoa</h2>
${list(['0–40 Itsensätyöllistäjä: Yritys omistaa sinut.', '41–80 Pyörittäjä: Pyörität kovaa, mutta kaikki kulkee sinun kauttasi.', '81–120 Omistaja: Johdat yritystä etkä vain tee töitä siinä.'])}
<h2>Mitä testi mittaa</h2>
<h3>Perusta: Kuka olet ja kenelle teet töitä.</h3>
${list(['Hinnoittelu (Mukava tyyppi)', 'Oikeat asiakkaat (Kaikkien kauppa)', 'Asiakkaan ongelma (Taiteilija)', 'Tarjonta ja toimitus (Keräilijä)'])}
<h3>Arki: Miten yritys oikeasti pyörii.</h3>
${list(['Kannattavuus (Uhrautuja)', 'Myynti (Myyntitykki)', 'Ihmiset ja vastuut (Yksinpelaaja)', 'Markkinointi (Piilohelmi)', 'Prosessit (Työjuhta)'])}
<h3>Omistaja: Mitä sinulle jää ja mitä se sinulle maksaa.</h3>
${list(['Riskit ja ennakointi (Toiveikas)', 'Suunta (Haaveilija)', 'Oma aika ja jaksaminen (Kiinni kasvanut)'])}
<h2>Näin vastaat</h2>
<p>Jokaisessa osassa on kuusi väittämää. Kerro, kuinka hyvin väittämä pitää paikkansa juuri nyt – ei sen mukaan, miten haluaisit asioiden olevan. Mitä enemmän olet samaa mieltä, sitä enemmän osa-alueessa on korjattavaa.</p>
<p>Heikoin osa-alueesi kertoo yrittäjätyyppisi. Raportti näyttää kaikki 12 osa-aluetta, tasosi ja 90 päivän ohjelman.</p>
<h2>Tulos ja yhteystiedot</h2>
<p>Pisteet, tason ja yrittäjätyypin näet heti. Koko raportin saat, kun jätät nimesi ja sähköpostisi. Tulos on itsearvio ja keskustelun lähtökohta, ei mitattu diagnoosi.</p>
<p><a href="/">Aloita testi</a></p>`,
  },
  {
    path: '/tietosuoja',
    title: 'Tietosuojaseloste · Get to Work',
    description: 'Näin Get to Work käsittelee tietoja, jotka jätät yrittäjätestin yhteydessä.',
    body: `<p>Päivitetty 28.10.2026</p>
<h1>Tietosuojaseloste</h1>
<p>Näin käsittelemme tietoja, jotka jätät yrittäjätestin yhteydessä.</p>
<h2>Rekisterinpitäjä</h2>
<p>Get to Work, Rasmus Rautavirta. Yhteydenotot: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
<h2>Mitä tietoja keräämme</h2>
<p>Kun avaat raporttisi lomakkeella, tallennamme nimesi, sähköpostiosoitteesi, puhelinnumerosi (jos annat sen) sekä testin tuloksen: kokonaispisteet, osa-alueiden pisteet, yrittäjätyypin, kehityskohteet ja testin valmistumisajan. Testin vastaukset käsitellään selaimessasi. Niitä ei lähetetä meille ennen kuin lähetät lomakkeen.</p>
<h2>Mihin tietoja käytetään</h2>
<p>Käytämme tietoja ollaksemme sinuun yhteydessä tuloksesi tiimoilta ja kertoaksemme palveluista, joista voisi olla sinulle apua. Käsittely perustuu suostumukseesi, jonka annat lähettämällä lomakkeen. Voit perua suostumuksen milloin tahansa ilmoittamalla siitä sähköpostilla.</p>
<h2>Säilytys ja käsittelijät</h2>
<p>Säilytämme tietoja niin kauan kuin niitä tarvitaan yhteydenpitoon, kuitenkin enintään 24 kuukautta viimeisestä yhteydenotosta, tai kunnes pyydät poistamaan ne. Tiedot tallennetaan Notioniin (Notion Labs, Inc.), ja sivusto toimii Vercelin (Vercel Inc.) palveluissa. Palveluntarjoajat voivat käsitellä tietoja myös EU:n ja ETA:n ulkopuolella. Tällöin siirrot perustuvat EU:n komission vakiosopimuslausekkeisiin tai EU–Yhdysvallat-tietosuojakehykseen. Emme myy emmekä luovuta tietoja muille.</p>
<h2>Oikeutesi</h2>
<p>Sinulla on oikeus tarkastaa tietosi, pyytää niiden oikaisemista tai poistamista, rajoittaa niiden käsittelyä ja perua suostumuksesi. Lähetä pyyntö osoitteeseen ${EMAIL}. Jos katsot, että tietojasi käsitellään lainvastaisesti, voit tehdä valituksen tietosuojavaltuutetun toimistolle (tietosuoja.fi).</p>
<h2>Selaimeen tallennettavat tiedot</h2>
<p>Jos valitset tallennuksen tälle laitteelle, testin vastaukset tallennetaan selaimesi paikalliseen tallennustilaan 120 päiväksi. Selain muistaa myös valitsemasi taustahahmon ja evästevalintasi. Näitä tietoja ei lähetetä meille. Sivustolla ei tällä hetkellä käytetä seuranta- tai markkinointievästeitä.</p>`,
  },
];

// Tekstiversio näkyy vain ilman JavaScriptiä: latausnäkymä piilotetaan silloin, ja teksti saa perustyylit.
const HEAD_EXTRA = `<noscript><style>.logo-loader{display:none!important}</style></noscript>
<style>.static-page{max-width:760px;margin:0 auto;padding:96px 24px 64px;color:#fff;background:#080e30;font-family:system-ui,sans-serif;line-height:1.6}.static-page a{color:#7dbbff}.static-page h1{font-size:2.2em;line-height:1.15}.static-page nav ul{display:flex;flex-wrap:wrap;gap:8px 20px;padding:0;list-style:none}</style>`;

function meta(page) {
  const url = SITE + (page.path === '/' ? '/' : page.path);
  return [
    `<meta name="description" content="${esc(page.description)}"/>`,
    `<link rel="canonical" href="${url}"/>`,
    `<meta property="og:type" content="website"/>`,
    `<meta property="og:site_name" content="Get to Work"/>`,
    `<meta property="og:locale" content="fi_FI"/>`,
    `<meta property="og:url" content="${url}"/>`,
    `<meta property="og:title" content="${esc(page.title)}"/>`,
    `<meta property="og:description" content="${esc(page.description)}"/>`,
    `<meta name="twitter:card" content="summary"/>`,
  ].join('');
}

let written = 0;
for (const page of PAGES) {
  let html = template;
  if (!/<title>[\s\S]*?<\/title>/.test(html) || !html.includes('<div id="root"></div>')) {
    throw new Error('static-pages: index.html ei ole odotetun muotoinen (title tai #root puuttuu)');
  }
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>${meta(page)}${HEAD_EXTRA}`);
  html = html.replace('<div id="root"></div>', `<div id="root"><div class="static-page">${nav}<main lang="fi">${page.body}</main>${footer}</div></div>`);
  const dir = page.path === '/' ? dist : new URL(`.${page.path}/`, dist);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL('index.html', dir), html);
  written += 1;
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(p => `  <url><loc>${SITE}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);

writeFileSync(new URL('llms.txt', dist), `# Get to Work

> Get to Work (Gettowork Oy, Espoo) yhdistää keikka-alustan helppouden, henkilöstöpalvelun poolin ja urakoitsijan vastuun. Asiakas kertoo tarpeen tekoälylle, joka pilkkoo työn ja kokoaa siihen yhden tekijän tai Crew'n; sisäinen pro-tiimi valvoo. Palvelua kehitetään parhaillaan. Better ways to get work done. Better ways to get to work. Prompt to done.

Get to Work PRO on laajempaa, jatkuvaa yhteistyötä jäsenyyden tapaan: oma vastuuhenkilö, työnjohto, useampi Crew ja raportointi. Get to Work ei ole perinteinen henkilöstövuokraus, rekrytointipalvelu tai avoin keikka-alusta. Crewit ja urapolku ovat rakenteilla.

## Sivut

- [Tietoa yrityksestä](${SITE}/tietoa): mitä Get to Work tekee, miten se toimii ja mihin se pyrkii
- [Yrittäjätesti](${SITE}/): pyöritätkö sinä yritystä, vai pyörittääkö se sinua? 72 väittämän itsearvio yrittäjälle
- [Tietoa testistä](${SITE}/kysely): testin osa-alueet ja tasot
- [Tietosuojaseloste](${SITE}/tietosuoja)

## Yhteystiedot

- Sähköposti: ${EMAIL}
- Puhelin: 044 236 1914
- Gettowork Oy, Y-tunnus 3196576-1, Espoo
`);

console.log(`static-pages: ${written} sivua, sitemap.xml ja llms.txt kirjoitettu`);
