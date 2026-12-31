const WORDS = ['Clear pricing', 'Fast turnaround', 'Direct access', 'Revisions included'];
const REPEATED = [...WORDS, ...WORDS, ...WORDS, ...WORDS];

function Group({ hidden }) {
  return (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {REPEATED.map((w, i) => (
        <span className="chip" key={`${w}-${i}`}>{w}</span>
      ))}
    </div>
  );
}

/* Two crossing bands forming an X */
export default function Banner() {
  return (
    <section className="x-band" data-id="banner" aria-label="Our promise">
      <div className="marquee mq-a">
        <div className="marquee-track">
          <Group />
          <Group hidden />
        </div>
      </div>
      <div className="marquee mq-b">
        <div className="marquee-track">
          <Group />
          <Group hidden />
        </div>
      </div>
    </section>
  );
}
