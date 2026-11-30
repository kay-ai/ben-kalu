import projectsJson from '@/data/projects.json';
import wardPhotosJson from '@/data/ward-photos.json';

export type Sector = 'education' | 'roads' | 'power' | 'agriculture' | 'water' | 'health' | 'civic' | 'empowerment' | 'federal';
export type Status = 'done' | 'ongoing' | 'awaiting';
/** n: number in the register, w: ward, s: sector, st: status, t: title */
export type Project = { n: number; w: string; s: Sector; st: Status; t: string };
export type Photo = { k: string; alt: string };
/** a ward name, or 'wide' (constituency-wide and federal institutions) or 'all' */
export type Scope = string;

export const PROJECTS = projectsJson as Project[];
export const WARD_PHOTOS = wardPhotosJson as Record<string, Photo[]>;

export const WARDS = ['Itumbauzo', 'Bende', 'Ozuitem', 'Uzuakoli', 'Umuimenyi', 'Umuhu/Ezechi', 'Igbere A', 'Igbere B', 'Ugwueke/Ezeukwu', 'Item A', 'Item B', 'Item C', 'Amankalu/Akoliufu'];
export const WIDE = ['Constituency-wide', 'Federal institutions'];

export const SECTOR_LABEL: Record<Sector, string> = {
  education: 'Education & ICT',
  roads: 'Roads & bridges',
  power: 'Power & lighting',
  agriculture: 'Farming',
  water: 'Water',
  health: 'Health',
  civic: 'Civic & housing',
  empowerment: 'Empowerment',
  federal: 'Federal institutions'
};
export const SECTOR_ORDER = Object.keys(SECTOR_LABEL) as Sector[];

export const COUNTS: Record<string, number> = PROJECTS.reduce((acc, p) => { acc[p.w] = (acc[p.w] || 0) + 1; return acc; }, {} as Record<string, number>);
export const N_ONGOING = PROJECTS.filter(p => p.st === 'ongoing').length;
export const N_AWAITING = PROJECTS.filter(p => p.st === 'awaiting').length;

const WIDE_PHOTOS: Photo[] = [{ k: 'umi46', alt: 'Food support distribution' }, { k: 'ben56', alt: 'Distribution of drugs to health centres in Bende' }, { k: 'ben62', alt: 'Solar streetlights at night' }, { k: 'ben69', alt: 'Solar mini-grid' }];
const ALL_PHOTOS: Photo[] = [{ k: 'umi24', alt: 'Road and bridge in Nkpa' }, { k: 'itu13', alt: 'Pupils at a new classroom block' }, { k: 'ben69', alt: 'Solar mini-grid' }, { k: 'ben38', alt: 'Maternity centre at Okputong' }, { k: 'ozu3', alt: 'Commissioning a solar borehole in Ozuitem' }];

export function inScope(p: Project, scope: Scope) {
  if (scope === 'all') return true;
  if (scope === 'wide') return WIDE.includes(p.w);
  return p.w === scope;
}
export function photosFor(scope: Scope): Photo[] {
  return scope === 'all' ? ALL_PHOTOS : scope === 'wide' ? WIDE_PHOTOS : WARD_PHOTOS[scope] || [];
}
export function scopeLabel(scope: Scope) {
  return scope === 'all' ? 'All of Bende' : scope === 'wide' ? 'Across Bende' : scope;
}
export function scopeLine(scope: Scope) {
  return scope === 'all' ? 'across the constituency' : scope === 'wide' ? 'serving every ward, plus federal institutions in Abia' : `in ${scope} ward`;
}

export const WARD_CHOICES = [
  ...WARDS.map(w => ({ key: w, label: w, n: COUNTS[w] || 0 })),
  { key: 'wide', label: 'Across the constituency', n: WIDE.reduce((a, w) => a + (COUNTS[w] || 0), 0) },
  { key: 'all', label: 'All of Bende', n: PROJECTS.length }
];
