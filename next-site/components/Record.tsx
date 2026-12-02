'use client';
import Image from 'next/image';
import { useExplorer } from './ExplorerContext';
import { ArrowRight } from './icons';
import { photoCount, photosHref } from '@/lib/gallery';

type Tile = {
  sector: string; cls: string; src: string; alt: string; sizes: string;
  num: string; title: string; text: string; go?: string;
};

const TILES: Tile[] = [
  { sector: 'roads', cls: 'tile--7 tile--tall tile--wide-m', src: 'wards/umi24-1400.webp', alt: 'Aerial view of the new road and bridge in Nkpa, Umuimenyi', sizes: '(max-width:640px) 100vw, 58vw',
    num: '47', title: 'Roads & bridges', text: 'A 6.3 km road with two bridges in Nkpa, the 5.5 km Agbua–Elugwuba–Uzuakoli road, and the 11 km Bende–Itumbauzo bypass under way.', go: 'See all road projects' },
  { sector: 'power', cls: 'tile--5', src: 'work/ben73-1600.webp', alt: 'Aerial view of the solar mini-grid in Bende', sizes: '(max-width:640px) 100vw, 42vw',
    num: '22', title: 'Power', text: 'A 1,000 KVA solar mini-grid at Onuinyang, 26 transformers, two in every ward, and a 2 × 7.5 MVA substation coming to Bende Town.', go: 'See all power projects' },
  { sector: 'education', cls: 'tile--5', src: 'wards/itu13-1400.webp', alt: 'Pupils celebrating outside a new classroom block in Itumbauzo', sizes: '(max-width:640px) 100vw, 42vw',
    num: '76', title: 'Education & ICT', text: '160+ classrooms built or renovated in every ward, and 11+ ICT and e-learning centres.', go: 'See all school projects' },
  { sector: 'health', cls: 'tile--4', src: 'wards/ben38-1400.webp', alt: 'The new maternity centre at Okputong, Bende', sizes: '(max-width:640px) 100vw, 33vw',
    num: '11', title: 'Health', text: 'A 50-bed hospital in Bende, a 50-bed specialist hospital at Amaukwu Igbere and a maternity centre at Okputong.' },
  { sector: 'water', cls: 'tile--4', src: 'work/umi42-1600.webp', alt: 'Community members at the commissioning of a solar-powered borehole', sizes: '(max-width:640px) 100vw, 33vw',
    num: '14', title: 'Water', text: 'Solar-powered boreholes from Ihemba to Umukoma, and the Bende Water Scheme brought back to life.' },
  { sector: 'agriculture', cls: 'tile--4', src: 'wards/ben3-1400.webp', alt: 'An engineer inside the new rice processing mill in Bende', sizes: '(max-width:640px) 100vw, 33vw',
    num: '17', title: 'Farming', text: 'Rice mills, cassava and palm oil plants across the wards, and 20,000 birds for poultry farmers.' },
  { sector: 'empowerment', cls: 'tile--6 tile--wide-m', src: 'wards/umi46-1400.webp', alt: 'A truck of food support being distributed to residents in Umuimenyi', sizes: '(max-width:640px) 100vw, 50vw',
    num: '20,000', title: 'Youths & women', text: 'Empowered in Bende, plus scholarships, overseas training and support for 800+ constituents through federal grants.', go: 'See all empowerment projects' },
  { sector: 'civic', cls: 'tile--6 tile--wide-m', src: 'wards/ben29-1400.webp', alt: 'The new Nigeria Immigration Service office in Bende', sizes: '(max-width:640px) 100vw, 50vw',
    num: '15', title: 'Civic & housing', text: 'Town halls, markets, Bende Stadium, an Immigration office, and a 250-unit federal housing estate coming to Umuoche.', go: 'See all civic projects' }
];

export default function Record() {
  const { openSector } = useExplorer();
  return (
    <section className="record sec" id="record" aria-labelledby="record-title">
      <div className="wrap">
        <div className="sec__head">
          <div><h2 className="h2" id="record-title" data-r="mask">214 projects across Bende</h2></div>
          <div data-r="up">
            <p className="lead muted">Each sector with photographs from the sites. Every tile opens the full list of projects in that sector, or its photographs.</p>
            <p className="record__all"><a className="btn btn--crimson btn--sm" href={photosHref()}>See all {photoCount({})} project photos <ArrowRight /></a></p>
          </div>
        </div>
        <div className="bento">
          {TILES.map(t => {
            const n = photoCount({ type: t.sector });
            return (
              <div key={t.sector} className={`tile ${t.cls}`} data-r="photo">
                <span className="tile__img"><Image src={`/assets/img/${t.src}`} alt={t.alt} fill sizes={t.sizes} /></span>
                <span className="tile__body">
                  <span className="tile__top"><span className="tile__num">{t.num}</span><span className="tile__title">{t.title}</span></span>
                  <span className="tile__text">{t.text}</span>
                  <span className="tile__links">
                    <button type="button" className="tile__go tile__hit" onClick={() => openSector(t.sector)}>
                      {t.go ? <>{t.go} <ArrowRight /></> : <span className="sr-only">See all {t.title.toLowerCase()} projects</span>}
                    </button>
                    {n >= 3 && <a className="tile__go tile__ph" href={photosHref({ type: t.sector })}>{n} photos <ArrowRight /></a>}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
