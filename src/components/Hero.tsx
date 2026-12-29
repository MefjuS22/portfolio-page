import { heroWords, links, location } from '../content';
import { CvButton } from './CvButton';
import { TypeCycle } from './TypeCycle';

export function Hero() {
  return (
    <section className="hero" id="top" data-snap="center">
      <div className="wrap hero-inner">
        <p className="brand-name">Mateusz Smyda</p>
        <p className="eyebrow">Senior Software Engineer · {location}</p>
        <h1>
          <TypeCycle words={heroWords} /> software, end to end.
        </h1>
        <p className="lead">
          At Codibly I ship charging products across mobile, web and the
          services behind them — and mentor engineers on the team.
        </p>
        <div className="actions">
          <CvButton />
          <a className="button" href={links.email}>
            Email me
          </a>
        </div>
        <p className="hero-facts">English advanced · Polish native</p>
        <span className="scroll-cue">Scroll into the network ↓</span>
      </div>
    </section>
  );
}
