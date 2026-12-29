import { productStory } from '../content';

/** Words light up one by one while scrolling (driven by --w per word). */
export function ProductStory() {
  return (
    <section
      className="highlight-runway"
      data-scrub="words"
      aria-labelledby="highlight-title"
    >
      <div className="highlight-pin">
        <div className="wrap">
          <p className="highlight-kicker">The product stack</p>
          <h2 className="word-story" id="highlight-title">
            {productStory.split(' ').map((word, i) => (
              <span key={i} data-word>
                {word}{' '}
              </span>
            ))}
          </h2>
        </div>
      </div>
    </section>
  );
}
