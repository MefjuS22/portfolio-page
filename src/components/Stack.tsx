import { stack } from '../content';
import { asset } from '../lib/asset';
import { Picture } from './Picture';

export function Stack() {
  return (
    <section className="section" id="stack" data-snap="center">
      <div className="wrap">
        <p className="section-label">What carries it</p>
        <h2>How I ship charging products.</h2>
        <div
          className="stack-columns"
          aria-label="Technology stack by product layer"
        >
          {stack.map((column) => (
            <section className="stack-column" key={column.title}>
              <h3>{column.title}</h3>
              <div className="stack-names">
                {column.items.map((item) => (
                  <span className="stack-name" key={item.name}>
                    {item.name}
                    <img
                      src={asset(`assets/icons/${item.icon}.svg`)}
                      alt=""
                      width={26}
                      height={26}
                    />
                  </span>
                ))}
              </div>
              <p className="stack-caption">{column.caption}</p>
            </section>
          ))}
        </div>
        <div className="stack-bleed">
          <Picture
            name="ev-curbside"
            widths={[480, 720, 1080, 1600, 2000]}
            fallback="ev-curbside-1600.jpg"
            sizes="min(100vw, 1400px)"
            alt="Curbside EV charging in the rain"
            width={1600}
            height={893}
            className="stack-visual"
          />
        </div>
      </div>
    </section>
  );
}
