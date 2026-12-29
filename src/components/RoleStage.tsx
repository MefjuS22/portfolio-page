import { stage } from '../content';
import { Picture } from './Picture';

/** "EV charging." zooms in, then the role card grows to full bleed (driven by --zoom/--stage). */
export function RoleStage() {
  return (
    <section
      className="handoff-runway"
      data-scrub="handoff"
      data-snap="start"
      aria-labelledby="role-title"
    >
      <div className="handoff-pin">
        <svg
          className="zoom-svg"
          viewBox="0 0 1400 280"
          role="img"
          aria-labelledby="zoom-title"
        >
          <title id="zoom-title">EV charging.</title>
          <text
            x="700"
            y="180"
            textAnchor="middle"
            fontSize="210"
            letterSpacing="-10"
          >
            <tspan fill="#f5f5f7">EV </tspan>
            <tspan fill="#2997ff">charging.</tspan>
          </text>
        </svg>
        <article className="role-stage" data-progress-target>
          <Picture
            name="ev-stage"
            widths={[480, 720, 1080, 1600, 2000]}
            fallback="ev-stage-1600.jpg"
            sizes="100vw"
            alt="EV charging on a rainy night"
            width={1600}
            height={893}
            className="stage-media"
          />
          <div className="stage-copy">
            <div className="stage-top">
              <span>{stage.company}</span>
              <span>{stage.period}</span>
            </div>
            <div className="stage-main">
              <h2 id="role-title">{stage.title}</h2>
              <p>{stage.body}</p>
            </div>
            <div className="stage-bottom">
              {stage.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
