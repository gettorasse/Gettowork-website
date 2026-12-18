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
<p>Get to Work kokoaa yritysten ongelmien ympärille oikeat projektitiimit ja johtaa työn maaliin. <a href="/tietoa">Tietoa yrityksestä</a>.</p>`,
  },
  {
    path: '/tietoa',
    title: 'Get to Work – Johdetut projektit ja osaajayhteisö',
    description: 'Kerro yrityksesi haaste. Get to Work selvittää ongelman, kokoaa oikean projektitiimin ja johtaa työn loppuun. Osaajille projekteja, yhteisö ja tukea.',
    body: `<p>Get to Work</p>
<h1>Työ tehdään yhdessä.</h1>
<p>Kokoamme oikeat ihmiset oikeiden ongelmien ympärille. Johdamme työn ja viemme ratkaisut maaliin.</p>
<p><a href="mailto:${EMAIL}?subject=Ratkaistava%20haaste">Kerro tarpeesi ilmaiseksi</a> · <a href="#tyontekijoille">Liity osaajayhteisöön</a></p>
<p>Rakennamme parhaillaan osaajayhteisöä. Aloitamme markkinoinnin ja digitaalisen kehityksen projekteista.</p>

<h2 id="miksi">Kuka kokoaa kokonaisuuden?</h2>
<p>Yritykset tarvitsevat ratkaisuja, mutta eivät aina tiedä, mitä osaamista niiden ongelma vaatii. Samaan aikaan osaajat joutuvat hankkimaan projektit, myymään palvelunsa ja hoitamaan hallinnon yksin. Me yhdistämme osaamisen, yhteisön ja vastuun. Yritys saa ratkaisun, osaaja tiimin ja mahdollisuuden jatkuvuuteen.</p>
<h3>Miten eroamme muista?</h3>
<ul><li>Henkilöstövuokraus: painopiste on työntekijän ja työajan välittämisessä. Get to Work kokoaa tiimin ja johtaa työtä.</li><li>Freelancer-markkinapaikka: asiakas etsii usein tekijät ja johtaa kokonaisuutta. Get to Work vastaa yhteisestä lopputuloksesta.</li><li>Kevytyrittäjäpalvelu: tekijä hankkii itse asiakkaat ja projektit. Get to Work hankkii projektit, tiimin ja tuen.</li></ul>

<h2 id="mita-teemme">Ratkaisu, ei resurssilista.</h2>
<p>Get to Work auttaa yrityksiä ratkaisemaan todellisia liiketoiminnan haasteita. Sinun ei tarvitse määritellä ratkaisua, etsiä eri tekijöitä tai johtaa heidän työtään. Me hoidamme kokonaisuuden.</p>
${list(['Ongelma ensin', 'Oikea tiimi', 'Yhteinen vastuu'])}
<p>Rakennamme eri alojen osaajaverkostoa. Projektit kootaan ihmisten kykyjen, ei pelkkien ammattinimikkeiden perusteella. Tarpeen mukaan valitsemme myös työkalut, teknologian ja tekoälyn.</p>

<h2 id="nain-se-toimii">Ei irrallisia keikkoja. Johdettuja projekteja.</h2>
<ol><li>Ymmärrämme: selvitämme todellisen ongelman, tavoitteen ja esteet.</li><li>Suunnittelemme: ehdotamme ratkaisua, sovimme rajauksesta, hinnasta ja onnistumisen mittareista.</li><li>Kokoamme tiimin: valitsemme verkostosta oikeat osaajat ja määrittelemme heidän roolinsa.</li><li>Viemme maaliin: johdamme työtä, seuraamme etenemistä ja huolehdimme sovitusta toimituksesta.</li></ol>
<p>Yksi kumppani, yhteinen tavoite ja vastuu kokonaisuudesta. Oikeat projektit suunnitellaan ihmisten kesken, ja toteutuksesta sovitaan erikseen.</p>

<h2 id="tavat">Ongelma määrittää ratkaisun.</h2>
<p>Jos markkinointi ei tuo asiakkaita, ratkaisu ei välttämättä ole lisää mainoksia. Ensin selvitetään, miksi asiakkaat eivät osta. Sitten kootaan tiimi, joka ratkaisee ongelman kokonaisuutena.</p>
<p>Kuvitteellinen markkinointiprojekti:</p>
${list(['Strategia: kohderyhmä, viesti ja markkinoinnin suunta.', 'Luova työ: ilme, sisältö ja asiakkaalle näkyvä kokemus.', 'Teknologia: kanavat, ostopolku, toteutus ja seuranta.'])}
<p>Get to Work johtaa eri osaajien työtä. Tavoitteena enemmän oikeita yhteydenottoja ja parempi näkyvyys siihen, mikä tuottaa tuloksia.</p>
<p>Myynnin ja prosessien kehittäminen voivat hyödyntää samaa mallia. Yksi ensimmäisistä tuotteistetuista ratkaisuista on <a href="https://webshow.fi">Webshow</a>, kampanja lanseeraukseen, sesonkiin tai yhteistyöhön.</p>

<h2 id="crews">Oikeat ihmiset. Yksi tiimi.</h2>
<p>Kokoamme jokaiseen projektiin sopivan tiimin verkoston eri osaajista. Get to Work hankkii projektit ja johtaa työtä. Hyvin yhdessä toimivat tiimit voivat jatkaa seuraaviin projekteihin. Verkostoon voivat liittyä yksittäiset osaajat ja kumppaniyritykset.</p>

<h2 id="tyontekijoille">Sinun ei tarvitse tehdä kaikkea yksin.</h2>
<p>Get to Workista rakennamme ammatillista yhteisöä, johon osaaja voi kuulua.</p>
${list(['Me hankimme ja myymme sopivia projekteja.', 'Työskentelet muiden osaajien kanssa.', 'Saat projektijohdon, yhteiset käytännöt ja tukea.', 'Onnistunut työ avaa uusia mahdollisuuksia.'])}
<p>Rakennamme osaajaverkostoa parhaillaan. Yhteistyön sopimus- ja korvausmallit, mukaan lukien mahdolliset työsuhteet, määritellään erikseen.</p>
<p><a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin">Liity osaajayhteisöön</a></p>

<h2 id="laatu">Vastuu ei jää asiakkaalle.</h2>
<p>Asiakas ei joudu johtamaan joukkoa erillisiä tekijöitä. Get to Work vastaa yhteisestä suunnitelmasta, projektinjohdosta ja sovitusta lopputuloksesta.</p>

<h2 id="meista">Enemmän kuin yksittäinen projekti.</h2>
<p>Get to Workin idea on parempi tapa järjestää työ. Jokaisesta projektista jää yhteisöön osaamista, luottamusta ja toimintatapoja. Aloitamme kolmen veljeksen voimin markkinoinnista ja digitaalisesta kehityksestä. Kysynnän ja näyttöjen perusteella laajennamme uusiin osaamisalueisiin, kuten myyntiin, tekoälyyn ja yritysten sisäisiin prosesseihin.</p>
${list(['Projektit kasvattavat asiakasymmärrystä.', 'Tiimit oppivat toimimaan yhdessä ja rakentavat luottamusta.', 'Opit parantavat seuraavaa projektia.'])}
<p><strong>Missio:</strong> Koota oikeat ihmiset oikeiden ongelmien ympärille ja kantaa vastuu yhteisestä työstä.</p>
<p><strong>Visio:</strong> Työelämä, jossa osaajat eivät jää yksin ja yritykset saavat kokonaisia ratkaisuja.</p>
<p><strong>Yrityksille ratkaisuja. Osaajille yhteisö.</strong></p>
<p>Tulevaisuuden työ tehdään yhdessä.</p>

<h2>Kerro ongelmasi. Ratkaistaan se yhdessä.</h2>
<p><a href="mailto:${EMAIL}?subject=Ratkaistava%20haaste">Kerro tarpeesi ilmaiseksi</a> · <a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin">Liity osaajayhteisöön</a></p>`,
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

> Get to Work (Gettowork Oy, Espoo) ratkaisee yritysten liiketoiminnan haasteita kokoamalla oikeat ihmiset ongelman ympärille. Get to Work ymmärtää ongelman, suunnittelee ratkaisun, kokoaa projektitiimin, johtaa toteutuksen ja vastaa sovitusta lopputuloksesta.

Get to Work rakentaa osaajayhteisöä, jossa osaajien ei tarvitse myydä, hankkia projekteja ja työskennellä yksin. Yhteinen projektinjohto, käytännöt ja tuki auttavat osaajia onnistumaan. Sopimus- ja korvausmallit sovitaan erikseen. Toiminta alkaa markkinoinnin ja digitaalisen kehityksen projekteista; tavoitteena on laajentua kysynnän ja näyttöjen perusteella. Sivulla näkyvät tiimit ja asiakastilanteet ovat kuvitteellisia esimerkkejä.

Get to Work ei ole henkilöstövuokraamo, yksittäisten freelancereiden markkinapaikka eikä pelkkä laskutuspalvelu. Tavoite on johdettu projekti, yksi sopimuskumppani ja vastuu kokonaisuudesta.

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
