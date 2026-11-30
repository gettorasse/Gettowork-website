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
    description: 'Get to Work on tekoälyavusteinen palveluyritys. Kerro ongelma, saat ratkaisun: tekoäly tekee suunnitelman, ja Crew-tiimimme ja kumppanimme toteuttavat sen. Better ways to get work done. Better ways to get to work.',
    body: `<p>Get to Work · Beta</p>
<h1>Mitä pitäisi saada tehtyä?</h1>
<p>Kerro, mitä haluat saada ratkaistuksi. Me laadimme suunnitelman, kokoamme tekijät ja huolehdimme toteutuksesta.</p>
<p><a href="mailto:${EMAIL}?subject=Ty%C3%B6tilaus">Kerro tarpeesi ilmaiseksi</a> · <a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin%20(beta)">Ansaitse Get to Workissa</a></p>
<p>Rakennamme Get to Workia. Betan aikana tilaukset toteuttavat vakiintuneet kumppaniyrityksemme.</p>
<p lang="en">Better ways to get work done. Better ways to get to work.</p>

<h2>Työtä on. Tekijöitä on. Ne eivät vain löydä toisiaan.</h2>
<p>Yrityksillä on töitä, joihin omat kädet eivät riitä. Silti tekijöiden löytäminen on hidasta, laatu vaihtelee ja vastuu jää epäselväksi. Samaan aikaan moni haluaisi töihin, mutta ovi ei aukea. Get to Work tekee töiden teettämisestä helpompaa ja työelämästä parempaa.</p>
<h3>Tätä ratkaisemme</h3>
${list(['Et tiedä, mitä tarvitset: tekoäly selvittää tarpeen ja tekee suunnitelman', 'Tilaat tekijän, et lopputulosta: tilaat ratkaisun, ja me vastaamme siitä, että se toteutuu', 'Epävarmuus tekijän ammattitaidosta: varmennettu osaaminen ja tehtäväkohtaiset pätevyysvaatimukset', 'Vaihtuva henkilöstö: pysyvät tiimit ja tutut tekijät', 'Epätasainen työn laatu: yhteiset standardit, koulutus ja laadunvalvonta', 'Epäselvä hinnoittelu: läpinäkyvä ehdotus ennen työn aloittamista', 'Hidas tilaaminen: tekoälyavusteinen tilaus, joka etenee keskustelemalla', 'Asiakas joutuu johtamaan tekijöitä: Get to Work PRO vastaa työnjohdosta', 'Tekijä ei saavu paikalle: varahenkilöt ja keskitetty resurssienhallinta', 'Epäselvä vastuu ongelmatilanteissa: yksi vastuullinen sopimuskumppani PRO-palvelussa', 'Heikko sitoutuminen: oma työyhteisö, kulttuuri ja uramahdollisuudet', 'Kokemattoman vaikea päästä töihin: aloitus kokeneiden ammattilaisten rinnalla'])}

<h2>Kerro ongelma. Saat ratkaisun.</h2>
<p>Get to Work on tekoälyavusteinen palveluyritys. Sinun ei tarvitse tietää, mitä tarvitset. Kerro, mitä haluat saada ratkaistuksi, niin tekoäly laatii sinulle suunnitelman: mitä kannattaa tehdä ja missä järjestyksessä. Me tuomme siihen ammattilaiset, työkalut ja tekijät ja pidämme huolen, että asiat toteutuvat sovitusti.</p>
<p><strong>Et tilaa ihmisiä. Tilaat ratkaisun.</strong></p>
${list(['Helppo tilata: yhtä vaivatonta kuin minkä tahansa digitaalisen palvelun ostaminen.', 'Vastuu lopputuloksesta: ammattimaisen palvelu- ja urakointiyrityksen ote.', 'Työyhteisö: tiimit, joihin ihmiset haluavat kuulua.'])}
<p>Emme ole perinteinen henkilöstövuokraus, rekrytointipalvelu tai avoin keikka-alusta. Betan aikana työt toteuttavat vakiintuneet kumppaniyrityksemme: käytännön työt siivouksesta tapahtumiin sekä verkkosivut, some ja video.</p>
<h3>Nämä ihmiset saavat sen tehtyä</h3>
<p>Meillä ihmiset ovat lahjakkaita, ja moni osaa enemmän kuin yhden asian: kuvaaja voi pestä ikkunat ja verkkosuunnittelija olla loistava myyjä. Osaajia ovat esimerkiksi siivouksen ammattilainen, joustava tekijä, logistiikan osaaja, tapahtuma-avustaja, verkkosuunnittelija, somesisältöjen tekijä, markkinoinnin asiantuntija, kuvaaja, kuljettaja, ikkunanpesijä, graafinen suunnittelija, sisällöntuottaja, videoeditoija, myyjä, asiakaspalvelija, projektipäällikkö, tekoälyasiantuntija ja IT-tukihenkilö.</p>

<h2 lang="en">Prompt. Plan. Done.</h2>
<p>Kerro avustajallemme, mitä haluat saada ratkaistuksi. Se selvittää, mitä oikeasti tarvitset, ja tekee suunnitelman, jonka voit hyväksyä, muuttaa tai hylätä.</p>
<ol>
<li><strong>Kerro ongelmasi.</strong> Omin sanoin, kirjoittamalla tai puhumalla. Sinun ei tarvitse tietää, mitä tarvitset. Kertominen on maksutonta.</li>
<li><strong>Tekoäly selvittää tarpeen.</strong> Avustaja kysyy olennaiset kysymykset, pyytää tarvittaessa kuvia ja päättelee, mitä ratkaisu vaatii.</li>
<li><strong>Saat suunnitelman ja ehdotuksen.</strong> Suora lista siitä, mitä tehdään ja missä järjestyksessä, sekä tekijät, aikataulu ja hinta.</li>
<li><strong>Hyväksy, ja työ alkaa sovitusti.</strong> Voit myös pyytää muutoksia tai hylätä ehdotuksen. Kumppanimme toteuttaa työn sovitusti.</li>
</ol>
<p>Betassa tarpeesi lukee ihminen. Teemme suunnitelman ja tarjouksen tekoälyn avulla ja vastaamme sinulle henkilökohtaisesti. Avustaja, joka keskustelee kanssasi suoraan, on rakenteilla.</p>
<h3>Oikea tekijä työn vaativuuden mukaan</h3>
${list(['Standard: selkeästi määriteltävä ja vakioitava työ.', 'Professional: ammattitaitoa ja varmennettua osaamista vaativa työ.', 'Complex: vaativa työ tai urakka, jonka asiantuntija suunnittelee.'])}
<p>Kokematonta tekijää ei lähetetä yksin työhön, joka vaatii ammattilaisen osaamista. Uudet tekijät aloittavat kokeneiden rinnalla.</p>

<h2>Tätä rakennamme: pienet tiimit, iso vastuu.</h2>
<p>Get to Work rakentuu pienistä, itsenäisistä ja ammattitaitoisista tiimeistä, joita kutsumme Creweiksi. Ne toimivat kuin pienten yritysten verkosto yhden yrityksen sisällä. Esimerkkejä: Cleaning Crew, Logistics Crew, Event Crew, Web Crew, Content Crew, Media Crew ja Marketing Crew. Crewit ovat rakenteilla.</p>
<p>Get to Work tarjoaa tiimeille asiakashankinnan, teknologian, hallinnon, koulutuksen, laskutuksen ja laadunhallinnan. Oman Crewn voi perustaa ystävien tai entisten työkavereiden kanssa, kun osaaminen ja soveltuvuus on varmistettu. Yrittäjämäistä työtä ilman, että jokaisen tarvitsee perustaa oma yritys.</p>
<p>Henkilöstöpalvelut ja erikoistuneet yritykset, kuten markkinointi- ja mediatoimistot, täydentävät Crewejä kumppaneina. <a href="mailto:${EMAIL}?subject=Kumppaniksi">Kumppaniksi</a></p>

<h2>Tätä rakennamme: paikka, jossa halutaan olla töissä.</h2>
<p>Henkilöstövuokrauksessa moni tuntee olevansa vain lainassa. Get to Workissa kuulut yhteisöön, jolla on oma identiteetti, kulttuuri ja yhteiset tavoitteet.</p>
${list(['Nopea ja matala kynnys työelämään', 'Opit kokeneilta ammattilaisilta', 'Koulutusta ja ammatillista kehittymistä', 'Työskentelet tutussa tiimissä', 'Reilu palkkaus', 'Mahdollisuus pitkäaikaiseen työsuhteeseen', 'Etenemistä vastuullisempiin tehtäviin', 'Voit rakentaa ja johtaa omaa Crew-tiimiä'])}
<h3>Urapolku</h3>
${list(['Rookie: aloitat työelämässä ja opit kokeneempien rinnalla.', 'Crew Member: perehdytetty tiimin jäsen, joka työskentelee itsenäisesti.', 'Professional: oman alasi ammattilainen, jonka osaaminen on varmennettu.', 'Crew Leader: vastaat tiimisi toiminnasta, työn laadusta ja uusien perehdyttämisestä.', 'Crew Manager: johdat useita tiimejä tai omaa palveluliiketoiminnan osa-aluetta.'])}
<p><a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin%20(beta)">Ansaitse Get to Workissa</a></p>

<h2>Oikea ihminen oikeaan tehtävään.</h2>
<p>Kilpailuetumme ei perustu halvimpiin tekijöihin, vaan siihen, että oikeat ihmiset tekevät oikeat työt. Jokaisella tekijällä on digitaalinen osaamisprofiili: osaaminen, kokemus, pätevyydet ja koulutus.</p>
${list(['Hinta ennen aloitusta: saat tarjouksen ennen kuin mitään tehdään.', 'Vakiintuneet kumppanit, joilla on tarvittavat luvat ja vakuutukset.', 'Palaute jokaisesta työstä.', 'Kumppaniemme vakiintuneet tiimit.', 'Yksi yhteyshenkilö koko tilauksen ajan.', 'Tekoäly auttaa päätöksissä, mutta ihmiset vastaavat ammattitaidosta, turvallisuudesta ja laadusta.'])}
<p>Automatisoimme kaiken vastuun ympärillä, emme vastuuta. <span lang="en">People powered. AI assisted.</span></p>

<h2>Enemmän kuin keikkojen välitys.</h2>
<p>Oman työn tai yrityksen luominen on nykyään vaikeaa. Keikkatyössä tekijä jää usein yksin: pitäisi löytää asiakkaat, hoitaa markkinointi ja todistaa osaamisensa. Get to Work on väliporras ja paikka lahjakkaille ihmisille, myös niille, jotka osaavat monta asiaa. Crewin kautta voit tarjota osaamistasi palveluna turvallisesti, ja työllä on isompi merkitys.</p>
${list(['Sinä tuot osaamisen: teet sitä, missä olet hyvä, omassa Crewissäsi ja ilman omaa yritystä.', 'Me varmistamme laadun: palvelu vastaa sitä, mitä luvattiin.', 'Me tuomme näkyvyyden: markkinointi, asiakkaat ja tekoäly toimivat taustalla puolestasi.'])}
<p><strong>Missio:</strong> Tehdä oman osaamisen tarjoamisesta turvallista ja töiden teettämisestä helppoa.</p>
<p><strong>Visio:</strong> Paikka, jossa asiat saadaan tehtyä ja oikeat ihmiset pääsevät tekemään oikeita asioita.</p>
<p><strong>Homma hoidetaan. Se on lupauksemme.</strong> Tekoäly on mahdollistaja. Ihmiset ovat pääosassa.</p>

<h2>Get to Work PRO (tulossa): kun tarvitset kumppanin, et vain tekijöitä.</h2>
<p>Crew kantaa jo ison vastuun yksittäisestä työstä. PRO on laajempaa ja jatkuvaa yhteistyötä: olemme mukana suunnittelussa, työnjohdossa ja laadussa, ja tekoäly pitää kokonaisuuden koossa. Vähän kuin jäsenyys, jolla Get to Work toimii tiiminne jatkeena.</p>
${list(['Oma vastuuhenkilö koko kokonaisuudelle', 'Yhteinen suunnitelma: tavoitteet, vaiheet ja resurssit', 'Työnjohto: me johdamme tekijät', 'Useampi Crew samassa kokonaisuudessa', 'Laatu ja säännöllinen raportointi', 'Jatkuvuus ja varahenkilöt', 'Tekoäly taustalla pitää tarjoukset, aikataulut ja resurssit ajan tasalla', 'Yksi sopimus, yksi lasku'])}
<p><a href="mailto:${EMAIL}?subject=Get%20to%20Work%20PRO">Kiinnostaako PRO? Kerro meille</a></p>

<h2>Selitä tarpeesi. Get to Work saa sen tehtyä.</h2>
<p><a href="mailto:${EMAIL}?subject=Ty%C3%B6tilaus">Kerro tarpeesi ilmaiseksi</a> · <a href="mailto:${EMAIL}?subject=Tekij%C3%A4ksi%20Get%20to%20Workiin%20(beta)">Ansaitse Get to Workissa</a></p>
<p>Prompt to done.</p>`,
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

> Get to Work (Gettowork Oy, Espoo) on beta-vaiheessa oleva tekoälyavusteinen palvelu. Asiakas kertoo ongelman, saa suunnitelman ja tarjouksen, ja betan aikana työt toteuttavat vakiintuneet kumppaniyritykset. Crewit, moniosaajien profiilit ja PRO ovat rakenteilla. Asiakas ei tilaa ihmisiä vaan ratkaisun. Osaajat: siivous, henkilöstö, logistiikka, tapahtumat, verkkosivut, some, markkinointi sekä video ja valokuvaus. Better ways to get work done. Better ways to get to work. Prompt to done.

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
