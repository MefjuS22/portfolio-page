import { CvButton } from './CvButton';

export function Nav() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="local-nav">
        <strong>
          <a href="#top" className="brand-link">
            Mateusz Smyda
          </a>
        </strong>
        <nav className="nav-links" aria-label="Portfolio">
          <a href="#top">Home</a>
          <a href="#career">Career</a>
          <a href="#stack">Stack</a>
          <a href="#contact">Contact me</a>
          <CvButton className="cv" />
        </nav>
      </header>
    </>
  );
}
