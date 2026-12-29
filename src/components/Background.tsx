export function Background() {
  return (
    <div className="page-glow" aria-hidden="true">
      <div className="page-glow-shift">
        {['a', 'b', 'c', 'd', 'e'].map((id) => (
          <span key={id} className={`blob blob-${id}`} />
        ))}
      </div>
      <div className="spotlight" />
      <canvas id="energy-field" />
      <div className="veil" />
      <div className="grain" />
    </div>
  );
}
