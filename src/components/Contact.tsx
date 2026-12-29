import { contactWords, links, location } from '../content';
import { CvButton } from './CvButton';
import { ExternalLink } from './ExternalLink';
import { Picture } from './Picture';
import { TypeCycle } from './TypeCycle';

export function Contact() {
  return (
    <section className="contact" id="contact" data-snap="center">
      <div className="wrap contact-layout">
        <figure className="contact-portrait">
          <Picture
            name="mateusz-smyda"
            widths={[240, 360, 480, 720]}
            fallback="mateusz-smyda-360.png"
            sizes="(max-width: 760px) 120px, 148px"
            alt="Mateusz Smyda"
            width={360}
            height={450}
          />
        </figure>
        <div className="contact-copy">
          <p className="section-label">Next chapter</p>
          <h2>
            <span className="line">
              Build the next <TypeCycle words={contactWords} delay={700} />
            </span>{' '}
            <span className="line">product with me.</span>
          </h2>
          <p>
            {location}. Hiring for senior charging, energy or product
            engineering across apps and services? Get my CV or email the role
            details.
          </p>
          <div className="actions">
            <CvButton />
            <a className="button" href={links.email}>
              Email me
            </a>
          </div>
          <p className="contact-meta">
            <a href={links.email}>{links.emailLabel}</a>
            {' · '}
            <ExternalLink href={links.linkedin}>
              LinkedIn · mateuszsmyda
            </ExternalLink>
          </p>
        </div>
      </div>
    </section>
  );
}
