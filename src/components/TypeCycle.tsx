import { useEffect, useState } from 'react';
import { REDUCED_MOTION } from '../lib/motion';

type TypeCycleProps = { words: string[]; delay?: number };

const TYPE_MS = 95;
const HOLD_MS = 1400;

/**
 * Typewriter that cycles through `words`.
 * Screen readers and crawlers get the first word once (sr-only). The animated copy is drawn by CSS
 * (`content: attr(data-text)`) on an aria-hidden span, so it is neither announced keystroke by
 * keystroke nor duplicated in the heading text ("ChargingCharging").
 */
export function TypeCycle({ words, delay = 0 }: TypeCycleProps) {
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches || words.length < 2) return;

    let wordIndex = 0;
    let length = words[0].length;
    let deleting = true;
    let timer = 0;

    const tick = () => {
      const word = words[wordIndex];
      length += deleting ? -1 : 1;
      setText(word.slice(0, Math.max(0, length)));

      if (!deleting && length === word.length) {
        deleting = true;
        timer = window.setTimeout(tick, HOLD_MS);
        return;
      }
      if (deleting && length <= 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        length = 0;
      }
      timer = window.setTimeout(tick, TYPE_MS);
    };

    timer = window.setTimeout(tick, HOLD_MS + delay);
    return () => window.clearTimeout(timer);
  }, [words, delay]);

  return (
    <>
      <span className="sr-only">{words[0]}</span>
      <span className="type-cycle" aria-hidden="true" data-text={text} />
    </>
  );
}
