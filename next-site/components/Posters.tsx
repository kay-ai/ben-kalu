'use client';
import Image from 'next/image';
import { Download, Share } from './icons';
import { useShare } from './useShare';
import { SHARE_TEXT } from '@/lib/config';

const POSTERS = [
  'Bende Continuity 2027 poster, crimson, blue suit',
  'Continuity 2027 poster, blue, Maka Odinma Bende',
  'Bende Continuity 2027 poster, yellow, red cap',
  'Continuity 2027 poster, crimson',
  'Bende Continuity 2027 poster, white, Maka Odinma Bende',
  'Vote Tinubu for President, Kalu for House of Reps poster'
];

export default function Posters() {
  const { pageUrl, links } = useShare();

  async function share(url: string) {
    const fallback = () => window.open(links.wa, '_blank', 'noopener');
    if (!navigator.share) return fallback();
    try {
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], url.split('/').pop() || 'poster.jpg', { type: 'image/jpeg' });
      const data = { files: [file], text: `${SHARE_TEXT} ${pageUrl}` };
      if (navigator.canShare?.(data)) await navigator.share(data);
      else await navigator.share({ text: SHARE_TEXT, url: pageUrl });
    } catch (err) {
      if (!(err instanceof Error) || err.name !== 'AbortError') fallback();
    }
  }

  return (
    <section className="posters sec" id="posters" aria-labelledby="posters-title">
      <div className="wrap">
        <div className="sec__head">
          <div><h2 className="h2" id="posters-title" data-r="mask">Campaign posters</h2></div>
          <p className="lead muted" data-r="up">Download a poster for your WhatsApp status, your gate or your shop window, or send it straight to a friend.</p>
        </div>
        <div className="pgrid" data-stagger>
          {POSTERS.map((alt, i) => {
            const f = `/assets/posters/bende-continuity-2027-${i + 1}`;
            return (
              <div className="poster" key={f}>
                <Image src={`${f}-thumb.webp`} alt={alt} width={560} height={792} sizes="(max-width:640px) 50vw, (max-width:1180px) 33vw, 16vw" />
                <div className="poster__acts">
                  <a href={`${f}.jpg`} download={`bende-continuity-2027-${i + 1}.jpg`}><Download />Save</a>
                  <button type="button" onClick={() => share(`${f}.jpg`)}><Share />Share</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
