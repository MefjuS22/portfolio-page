import { links, location } from '../content';
import { ExternalLink } from './ExternalLink';

export function Footer() {
  return (
    <footer>
      <span>Mateusz Smyda · {location}</span>
      <nav aria-label="Social profiles">
        <ExternalLink href={links.github}>GitHub · MefjuS22</ExternalLink>
        <ExternalLink href={links.linkedin}>
          LinkedIn · mateuszsmyda
        </ExternalLink>
      </nav>
    </footer>
  );
}
