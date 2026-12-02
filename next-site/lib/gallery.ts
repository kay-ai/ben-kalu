import galleryJson from '@/data/gallery.json';
import { SECTOR_LABEL, SECTOR_ORDER, WARDS, type Sector } from '@/lib/data';

/** One picture from the campaign's Drive folders.
 *  k: file key (public/assets/img/gallery/{k}-600.webp and -1400.webp), w: ward, s: sector (absent when the site is unclear),
 *  t: what it shows, r: width / height, v: Google Drive file id when the item is a video clip. */
export type Pic = { k: string; w: string; s?: Sector; t: string; r: number; v?: string };

export const GALLERY = galleryJson as Pic[];

export const picSrc = (p: Pic, size: 600 | 1400) => `/assets/img/gallery/${p.k}-${size}.webp`;
export const driveEmbed = (id: string) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;

export const PHOTO_SECTORS = SECTOR_ORDER.filter(s => GALLERY.some(p => p.s === s));
export const PHOTO_WARDS = WARDS.filter(w => GALLERY.some(p => p.w === w));
export const OTHER_LABEL = 'Other project sites';

export const photoCount = (f: { type?: string; ward?: string }) =>
  GALLERY.filter(p => (!f.type || p.s === f.type) && (!f.ward || p.w === f.ward)).length;

/** Link to the photo page with a type and/or ward already chosen. */
export function photosHref(f: { type?: string; ward?: string } = {}) {
  const q = new URLSearchParams();
  if (f.type) q.set('type', f.type);
  if (f.ward) q.set('ward', f.ward);
  const s = q.toString();
  return s ? `/photos?${s}` : '/photos';
}

export const sectorName = (s?: Sector) => (s ? SECTOR_LABEL[s] : OTHER_LABEL);

/** The documentary films, played from the campaign's Google Drive. */
export type Film = { id: string; title: string; text: string; length?: string; poster: string };
export const FILMS: Film[] = [
  {
    id: '1GTZ3WLphD8Y28ljKY9TJ0iJkaekb-ZH8',
    title: 'The Bende documentary',
    text: 'A documentary of more than one hundred projects delivered by Rt. Hon. Benjamin Okezie Kalu across the constituency.',
    poster: '/assets/img/gallery/ben73-1400.webp'
  },
  {
    id: '1LqkS2CT9KsTV4-IBHD5i8m-s01z3Gj-w',
    title: 'The work, ward by ward',
    text: 'Classrooms, roads, power and water projects filmed on site, from the air and on the ground.',
    length: '19 min',
    poster: '/assets/img/gallery/itu14-1400.webp'
  }
];
