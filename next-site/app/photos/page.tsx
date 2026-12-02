import type { Metadata } from 'next';
import Nav from '@/components/Nav';
import Gallery from '@/components/Gallery';
import Films from '@/components/Films';
import { Footer } from '@/components/Sections';
import Reveals from '@/components/Reveals';
import { ArrowRight } from '@/components/icons';
import { GALLERY, PHOTO_WARDS } from '@/lib/gallery';

export const metadata: Metadata = {
  title: 'Projects in photos | Rt. Hon. Benjamin Kalu, Bende Continuity 2027',
  description: `${GALLERY.length} photographs of roads, classrooms, power, water and health projects in all 13 wards of Bende Federal Constituency, plus the Bende documentaries.`,
  alternates: { canonical: '/photos' }
};

export default function Photos() {
  return (
    <>
      <Nav />
      <main id="main" className="photos">
        <header className="phead">
          <div className="wrap phead__in">
            <div>
              <p className="phead__kick" data-r="up"><a className="link" href="/#record">Bende Continuity 2027</a></p>
              <h1 className="phead__h" data-r="mask">Projects in photos</h1>
            </div>
            <div className="phead__side" data-r="up">
              <p className="lead">{GALLERY.length} photographs from the project sites in {PHOTO_WARDS.length} wards. Choose a project type or a ward, then open any photo to see it full size.</p>
              <p className="phead__go"><a className="btn btn--crimson btn--sm" href="#films">Watch the documentaries <ArrowRight /></a></p>
            </div>
          </div>
        </header>
        <div className="gal on-dark">
          <Gallery />
        </div>
        <Films />
      </main>
      <Footer />
      <Reveals />
    </>
  );
}
