/* Server-rendered sections: no client JavaScript needed. */
import Image from 'next/image';
import { ArrowUpRight, Download, InstagramIcon } from './icons';
import { N_AWAITING, N_ONGOING } from '@/lib/data';
import { INSTAGRAM_URL, YOUTUBE_ID, electionShort } from '@/lib/config';

const UNDER_WAY = [
  ['A 2 × 7.5 MVA electricity substation in Bende Town', 'A 33/11 kV injection substation with a feeder extension to Ozuitem, to steady power for homes and businesses.', 'Bende · Ozuitem'],
  ['The 11 km Bende–Itumbauzo bypass', 'Alongside the 9 km Bende–Ozuitem road and the 5 km Amaeke–Abam road.', 'Bende · Itumbauzo · Ozuitem · Umuhu/Ezechi'],
  ['Eme Bridge on the Nkpa road', "Finishing the river crossings that already carry Nkpa's new 6.3 km road.", 'Umuimenyi'],
  ['Solar power for 42,000 households', 'The Renewed Hope Light Up programme, reaching homes in all 13 wards.', 'All wards'],
  ['A 250-unit federal housing estate at Umuoche', 'A Renewed Hope Housing Estate attracted to Bende by the Federal Government.', 'Bende'],
  ['Federal roads: Bende–Arochukwu–Ohafia and Umuahia–Bende–Ohafia', 'Rehabilitation of Section I and general maintenance of Route 421.', 'Across the constituency']
];

export function Continuity() {
  return (
    <section className="cont sec" id="continuity" aria-labelledby="cont-title">
      <div className="wrap">
        <div className="cont__grid">
          <div className="cont__photo" data-r="photo">
            <Image src="/assets/img/work/ben80-1600.webp" alt="Residents walk the newly built Amaogwu road in Bende carrying an APC flag" fill sizes="(max-width:980px) 100vw, 44vw" />
          </div>
          <div>
            <h2 className="h2" id="cont-title" data-r="mask">Projects still under way</h2>
            <p className="lead cont__lead" data-r="up">
              <b>{N_ONGOING}</b> projects are still under way and <b>{N_AWAITING}</b> finished ones are waiting to be commissioned. Re-electing the Deputy Speaker keeps the federal backing that brought them to Bende.
            </p>
            <ol className="olist" data-stagger>
              {UNDER_WAY.map(([h, p, where]) => (
                <li key={h}><div><h3>{h}</h3><p>{p}</p><span className="where">{where}</span></div></li>
              ))}
            </ol>
            <p className="cont__go" data-r="up"><a className="btn btn--crimson" href="#wards">See the projects in your ward</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}

const MOSAIC = [
  { src: 'p33.webp', alt: 'Benjamin Kalu with WTO Director-General Dr. Ngozi Okonjo-Iweala in Geneva', pos: '50% 20%' },
  { src: 'p20.webp', alt: 'Benjamin Kalu at the European Parliament' },
  { src: 'p13.webp', alt: 'Benjamin Kalu and a Nigerian delegation at Chatham House, London' },
  { src: 'p42.webp', alt: 'Benjamin Kalu speaking at the Pan-African Parliament' },
  { src: 'p68.webp', alt: 'Benjamin Kalu at the 153rd Inter-Parliamentary Union Assembly in Arusha', pos: '50% 30%' }
];
const ROLES = [
  ['Since 2023', 'Deputy Speaker, 10th House of Representatives', "The second-highest office in Nigeria's House of Representatives, held by Bende's own representative."],
  ['Constitution', 'Chairman, Constitution Review Committee', 'Leads the House review of the 1999 Constitution.'],
  ['South East', 'Sponsor of the South East Development Commission Act', 'Championed the SEDC Act, signed into law by the President in 2024.'],
  ['Peace', 'Convener, Peace in the South East Project', 'A peace initiative for the South East, started in 2023.'],
  ['West Africa', 'Chairman, Finance, Administration & Budget, ECOWAS Parliament', "Also a member of the Pan-African Parliament's finance committee."],
  ['Global', 'Inter-Parliamentary Union rapporteur', 'Member of the steering committee of the Parliamentary Conference on the WTO.']
];

export function World() {
  return (
    <section className="world sec" id="world" aria-labelledby="world-title">
      <div className="wrap">
        <div className="sec__head">
          <div><h2 className="h2" id="world-title" data-r="mask">Roles beyond Bende</h2></div>
          <p className="lead muted" data-r="up">As Deputy Speaker, Benjamin Kalu represents Bende in Abuja, at the ECOWAS and Pan-African Parliaments and at the Inter-Parliamentary Union, and brings federal projects home.</p>
        </div>
        <div className="mosaic">
          {MOSAIC.map((m, i) => (
            <figure key={m.src} data-r="photo">
              <Image src={`/assets/img/world/${m.src}`} alt={m.alt} fill sizes={i === 0 ? '(max-width:980px) 100vw, 40vw' : '(max-width:980px) 50vw, 30vw'} style={m.pos ? { objectPosition: m.pos } : undefined} />
            </figure>
          ))}
        </div>
        <div className="roles" data-stagger>
          {ROLES.map(([b, h, p], i) => (
            <div key={h} className={`role${i === 0 ? ' role--hl' : ''}`}><b>{b}</b><h3>{h}</h3><p>{p}</p></div>
          ))}
        </div>
      </div>
    </section>
  );
}

const TIMELINE = [
  ['2002', 'Youngest local government chairman', 'Transition chairman of Bende Local Government Area.'],
  ['2007', 'Senior Special Adviser, Abia State', 'On local government and chieftaincy affairs.'],
  ['2019', 'Elected for Bende', 'House spokesperson and Chairman, Media & Public Affairs, 9th Assembly.'],
  ['2023', 'Deputy Speaker', 'Of the 10th House; chairs the Constitution Review Committee.'],
  ['2024', 'SEDC Act signed into law', 'National honour, Commander of the Order of the Niger (CON).'],
  ['2025', 'Commander of the Federal Republic', 'Elevated to CFR; LEADERSHIP Legislator of the Year.'],
  ['2026', 'PhD in Law, with distinction', 'University of Calabar; Daily Times Lawmaker of the Year.']
];

export function Journey() {
  return (
    <section className="journey sec on-dark" id="journey" aria-labelledby="journey-title">
      <div className="wrap">
        <div className="sec__head">
          <div><h2 className="h2" id="journey-title" data-r="mask">Public service since 2002</h2></div>
          <p className="lead muted" data-r="up">From chairman of Bende Local Government in 2002 to Deputy Speaker of the House of Representatives.</p>
        </div>
        <div className="tl-wrap">
          <span className="tl__bar" aria-hidden="true" />
          <ol className="tl" id="timeline" style={{ padding: 0, margin: 0 }}>
            {TIMELINE.map(([y, t, d]) => <li key={y}><p className="tl__y">{y}</p><p className="tl__t">{t}</p><p className="tl__d">{d}</p></li>)}
          </ol>
        </div>
        <div className="journey__foot" data-r="up">
          <Image src="/assets/img/world/beyond-borders-cover.webp" alt="Cover of Beyond Borders: Benjamin Okezie Kalu, Charting Nigeria's Voice on the Global Stage" width={700} height={965} sizes="120px" />
          <div>
            <h3>Beyond Borders: Charting Nigeria&apos;s Voice on the Global Stage</h3>
            <p>A special publication on the Deputy Speaker&apos;s parliamentary diplomacy, from the UK and the European Union to the IPU, the WTO and the Pan-African Parliament.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const AWARDS: { y: string; h: string; p: string; big?: boolean }[] = [
  { y: '2025 · National honour', h: 'Commander of the Order of the Federal Republic (CFR)', p: 'Conferred by President Bola Ahmed Tinubu on Democracy Day, elevated from CON.', big: true },
  { y: '2025', h: 'Legislator of the Year', p: 'LEADERSHIP Newspaper' },
  { y: '2026', h: 'Lawmaker of the Year', p: 'Daily Times Heroes Awards' },
  { y: '2024 · National honour', h: 'Commander of the Order of the Niger (CON)', p: 'Independence Day honours' },
  { y: '2023', h: 'Most Valuable Parliamentarian', p: 'OrderPaper' },
  { y: '2024', h: 'Michael Okpara Leadership Award', p: "The Premier's Prize" },
  { y: '2025', h: "Champion for Women's Rights", p: 'Inspire Her Award, with the Federal Ministry of Women Affairs' },
  { y: '2023 · Abia State Council of Traditional Rulers', h: 'Enyi Abia: the Strength of Abia', p: 'A traditional title from the royal fathers of Abia State.', big: true },
  { y: '2024 · Bende Traditional Rulers Council', h: 'Utabiri Bende', p: 'Honoured at home by the traditional rulers of Bende.', big: true }
];
const EDUCATION = [
  ['PhD, Law', 'University of Calabar, with distinction (2026)'],
  ['PhD', 'Policy & Strategic Studies, University of Abuja (2025)'],
  ['LL.M', 'Terrorism & International Humanitarian Law, with distinction'],
  ['MBA', 'Oxford Brookes University, United Kingdom'],
  ['FCIArb', 'Fellow, Chartered Institute of Arbitrators, UK']
];

export function Honours() {
  return (
    <section className="honours sec" id="honours" aria-labelledby="hon-title">
      <div className="wrap">
        <div className="sec__head">
          <div><h2 className="h2" id="hon-title" data-r="mask"><span data-count="104">104</span> honours and awards</h2></div>
          <p className="lead muted" data-r="up">National honours from the President, awards from Nigeria&apos;s press, and titles from traditional rulers.</p>
        </div>
        <div className="hon" data-stagger>
          {AWARDS.map(a => (
            <div key={a.h} className={`award${a.big ? ' award--big' : ''}`}><span className="award__y">{a.y}</span><h3>{a.h}</h3><p>{a.p}</p></div>
          ))}
        </div>
        <div className="edu" data-r="up">
          {EDUCATION.map(([b, s]) => <div key={s}><b>{b}</b><span>{s}</span></div>)}
        </div>
        <p className="all-awards">
          <a className="btn btn--crimson btn--sm" href="/assets/docs/benjamin-kalu-awards-and-honours.pdf" download>Download all 104 honours (PDF) <Download /></a>
        </p>
      </div>
    </section>
  );
}

export function Voice() {
  return (
    <section className="voice sec on-dark" id="voice" aria-labelledby="voice-title">
      <div className="wrap voice__grid">
        <div className="voice__fig" data-r="fade">
          <Image src="/assets/img/portrait/p39.webp" alt="Black and white portrait of Benjamin Kalu, hand on chin" width={1100} height={1903} sizes="(max-width:980px) 380px, 520px" />
        </div>
        <div>
          <h2 className="voice__h" id="voice-title" data-r="mask">In his words</h2>
          <div className="quote-stack">
            <blockquote className="q" data-r="up">We do not travel to be seen; we travel to secure Nigeria&apos;s seat at the table where the future is negotiated.<cite>Rt. Hon. Benjamin Okezie Kalu, PhD, CFR</cite></blockquote>
            <blockquote className="q q--sm" data-r="up">Africa doesn&apos;t need handouts. It needs partnership, one built on mutual respect, shared prosperity, and co-created solutions.</blockquote>
            {YOUTUBE_ID && (
              <div className="video">
                <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(YOUTUBE_ID)}`} title="Benjamin Kalu campaign video" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Ticket() {
  return (
    <section className="ticket sec" id="vote" aria-labelledby="vote-title">
      <div className="wrap">
        <div className="ticket__card">
          <div className="ticket__poster" data-r="fade">
            <Image src="/assets/posters/bende-continuity-2027-6.jpg" alt="Campaign poster: Vote Tinubu for President, Vote Kalu for House of Representatives" width={1131} height={1600} sizes="(max-width:980px) 100vw, 40vw" />
          </div>
          <div className="ticket__body">
            <h2 className="h2" id="vote-title">How to vote for Tinubu and Kalu</h2>
            <ol className="steps" data-stagger>
              <li><b>1</b><div><h3>Bring your PVC</h3><p>Your Permanent Voter&apos;s Card is your vote. Confirm your polling unit with INEC before the day.</p></div></li>
              <li><b>2</b><div><h3>Go to your polling unit on {electionShort}</h3><p>Be accredited and vote at your own unit. Stay until results are announced.</p></div></li>
              <li><b>3</b><div><h3>Thumbprint APC</h3><p>For Bola Ahmed Tinubu as President and Benjamin Kalu for the House of Representatives.</p></div></li>
            </ol>
            <div className="ticket__apc">
              <Image src="/assets/img/apc.webp" alt="APC party logo" width={56} height={56} />
              <p>All Progressives Congress<br /><span style={{ opacity: 0.75 }}>Renewed Hope · Bende Continuity</span></p>
            </div>
            <div className="ticket__actions">
              <a className="btn" href="#join">Volunteer as a polling agent</a>
              <a className="btn btn--ghost" href="https://inecnigeria.org/" target="_blank" rel="noopener">Visit INEC <ArrowUpRight /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__top">
          <div><p className="foot__big">Bende Continuity 2027<em>Maka Odinma Bende</em></p></div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><a className="link" href="/#record">The record</a></li>
              <li><a className="link" href="/#wards">Projects in your ward</a></li>
              <li><a className="link" href="/photos">Projects in photos</a></li>
              <li><a className="link" href="/#films">Documentaries</a></li>
              <li><a className="link" href="/#continuity">Why continuity</a></li>
              <li><a className="link" href="/#world">Bende to the world</a></li>
              <li><a className="link" href="/#honours">Honours</a></li>
            </ul>
          </div>
          <div>
            <h3>Take part</h3>
            <ul>
              <li><a className="link" href="/#join">Join the campaign</a></li>
              <li><a className="link" href="/#posters">Download posters</a></li>
              <li><a className="link" href="/#vote">How to vote</a></li>
              <li><a className="link" href="https://inecnigeria.org/" target="_blank" rel="noopener">INEC</a></li>
              {INSTAGRAM_URL && (
                <li><a className="link link--ig" href={INSTAGRAM_URL} target="_blank" rel="noopener"><InstagramIcon />Follow on Instagram</a></li>
              )}
            </ul>
          </div>
        </div>
        <div className="foot__bot">
          <p>Authorised by the Hon. Benjamin Kalu Volunteer Campaign Organisation.</p>
          <p>© {new Date().getFullYear()} Benjamin Kalu Campaign. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
