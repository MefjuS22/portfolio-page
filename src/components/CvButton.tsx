import { links } from '../content';
import { asset } from '../lib/asset';

const cvHref = asset(links.cv);

export function CvButton({
  className = 'button primary',
}: {
  className?: string;
}) {
  return (
    <a className={className} href={cvHref} download>
      Get my CV
    </a>
  );
}
