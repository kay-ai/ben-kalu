/* The values the campaign team may need to change. */

/** INEC's revised timetable (Feb 2026) sets the National Assembly election for Saturday 16 January 2027.
 *  Polls open 8:30 WAT. Change this one value if INEC moves the date. */
export const ELECTION_ISO = '2027-01-16T08:30:00+01:00';

/** YouTube ID of an official campaign video. Leave empty to hide the video block. */
export const YOUTUBE_ID = '';

/** Full address of the official Instagram account, e.g. 'https://www.instagram.com/handle/'. Leave empty to hide the link. */
export const INSTAGRAM_URL = '';

/** The site's public address, for share links and social previews. NEXT_PUBLIC_SITE_URL overrides it. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.votebenkalu.com';

export const SHARE_TEXT =
  'Bende Continuity 2027: 214+ projects across all 13 wards. Re-elect Rt. Hon. Benjamin Kalu for House of Reps. Maka Odinma Bende.';

const tz = { timeZone: 'Africa/Lagos' } as const;
export const electionDate = new Date(ELECTION_ISO);
export const electionLong = electionDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', ...tz });
export const electionShort = electionDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', ...tz });

export function timeLeft(now = Date.now()) {
  const ms = Math.max(0, electionDate.getTime() - now);
  return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60 };
}
