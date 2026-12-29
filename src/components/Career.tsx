import { career } from '../content';

export function Career() {
  return (
    <section className="section" id="career" data-snap="center">
      <div className="wrap">
        <p className="section-label">The path in</p>
        <h2>How I arrived at charging.</h2>
        <div className="ledger">
          {career.map((entry) => (
            <article className="ledger-row" key={entry.title}>
              <time>{entry.period}</time>
              <h3>{entry.title}</h3>
              <p>{entry.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
