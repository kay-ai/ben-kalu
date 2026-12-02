'use client';
import Image from 'next/image';
import { useState } from 'react';
import { FILMS, driveEmbed, type Film } from '@/lib/gallery';

function FilmCard({ f }: { f: Film }) {
  const [on, setOn] = useState(false);
  return (
    <article className="film">
      <div className="film__frame">
        {on ? (
          <iframe src={driveEmbed(f.id)} title={f.title} allow="autoplay; fullscreen; encrypted-media" allowFullScreen />
        ) : (
          <button type="button" className="film__play" onClick={() => setOn(true)} aria-label={`Play the film: ${f.title}`}>
            <Image src={f.poster} alt="" fill sizes="(max-width:980px) 100vw, 50vw" />
            <span className="film__btn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>
            {f.length && <span className="film__len">{f.length}</span>}
          </button>
        )}
      </div>
      <h3 className="h3 film__title">{f.title}</h3>
      <p className="film__text">{f.text}</p>
    </article>
  );
}

/** The documentary films. They stream from the campaign's Google Drive; the player loads only when someone presses play. */
export default function Films({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <section className="films sec on-dark" id="films" aria-labelledby="films-title">
      <div className="wrap">
        <div className="sec__head">
          <div><H className="h2" id="films-title" data-r="mask">Watch the documentaries</H></div>
          <p className="lead muted" data-r="up">Filmed at the project sites across Bende: the roads, classrooms, power and water, and the people who use them.</p>
        </div>
        <div className="films__grid" data-stagger>
          {FILMS.map(f => <FilmCard key={f.id} f={f} />)}
        </div>
      </div>
    </section>
  );
}
