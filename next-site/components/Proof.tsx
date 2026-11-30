'use client';
import { CountUp, useInView } from './motion';

const STATS: { to: number; suffix: string; label: string; sub: string }[] = [
  { to: 214, suffix: '+', label: 'Projects', sub: 'completed and under way' },
  { to: 13, suffix: '/13', label: 'Wards reached', sub: 'no ward left out' },
  { to: 160, suffix: '+', label: 'Classrooms', sub: 'built or renovated, plus 11+ ICT centres' },
  { to: 3700, suffix: '+', label: 'Solar streetlights', sub: 'plus 28+ transformers' },
  { to: 100, suffix: '+', label: 'Kilometres of road', sub: 'built and under way, with bridges in Nkpa' },
  { to: 500, suffix: '+', label: 'Jobs secured', sub: 'plus thousands of empowerment beneficiaries' }
];

export default function Proof() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <section className="proof" id="proof" aria-label="The record in numbers">
      <div className="wrap">
        {/* the stat cards ease in one after another while the numbers count up */}
        <div className={`proof__grid${inView ? ' is-in' : ''}`} data-stagger data-own ref={ref}>
          {STATS.map((s, i) => (
            <div className="stat" key={s.label} style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="stat__num"><CountUp to={s.to} suffix={s.suffix} run={inView} /></span>
              <span className="stat__lab">{s.label}</span>
              <span className="stat__sub">{s.sub}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
