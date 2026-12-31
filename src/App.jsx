import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Bird from './components/Bird.jsx';
import Banner from './components/Banner.jsx';
import Booking from './components/Booking.jsx';
import { flutter, setSound } from './sound.js';

const SERVICES = [
  { title: 'Website design', text: 'Fast, mobile-friendly websites that explain your services and turn visitors into clients.', meta: 'From a 5-page site' },
  { title: 'Poster & print', text: 'Posters, flyers, and banners designed to grab attention in print and on screens.', meta: 'Print-ready files included' },
  { title: 'Freelance marketing', text: 'Brand identity, social graphics, and campaign materials on a flexible plan.', meta: 'Monthly or per project' },
];

const PROJECTS = [
  { tag: 'Website', title: 'Local clinic website', text: 'A booking-focused site that doubled online appointment requests within three months.' },
  { tag: 'Poster', title: 'Festival poster series', text: 'A five-poster campaign that sold out early-bird passes.' },
  { tag: 'Brand', title: 'Café brand refresh', text: 'New logo, menu, and social kit that brought in a steady flow of regulars.' },
];

const GUIDE = {
  hero: { text: "Welcome to Luma! Scroll down and I'll guide you around.", align: 'center' },
  services: { text: 'Here is what we create — websites, posters, and marketing.', align: 'left' },
  projects: { text: 'A look at recent projects that brought real results.', align: 'left' },
  banner: { text: 'Clear pricing, fast turnaround, and revisions included.', align: 'left' },
  booking: { text: 'Pick a slot here for a free 15-minute consultation.', align: 'left' },
  footer: { text: 'Ready to build something great? Reach out anytime.', align: 'center' },
};

const W = () => window.innerWidth;
const H = () => window.innerHeight;

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('luma-theme') || 'dark');
  const [soundOn, setSoundOn] = useState(false);
  const [bird, setBird] = useState(() => ({
    x: [W() + 120, W() + 120, W() + 120], y: [110, 110, 110],
    scale: 1, scaleX: 1, rotate: 0, duration: 0.01,
  }));
  const [active, setActive] = useState('hero');
  const [heroReady, setHeroReady] = useState(false);
  const [footerReady, setFooterReady] = useState(false);
  const last = useRef({ x: W() + 120, y: 110 });
  const footerRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('luma-theme', theme);
  }, [theme]);

  // Fly the bird along a curved arc to a point, banking into the turn, with wing sound
  function flyTo(to, scale, duration = 1.4) {
    const from = last.current;
    const flip = to.x < from.x ? -1 : 1;
    const rotate = Math.max(-18, Math.min(18, (to.y - from.y) / 12));
    flutter(duration + 0.2);
    setBird({
      x: [from.x, (from.x + to.x) / 2, to.x],
      y: [from.y, Math.min(from.y, to.y) - 130, to.y],
      scale, scaleX: scale * flip, rotate, duration,
    });
    last.current = to;
  }

  // Grow or shrink the bird in place
  function scaleAt(scale) {
    const p = last.current;
    setBird((b) => ({
      ...b,
      x: [p.x, p.x, p.x], y: [p.y, p.y, p.y],
      scale, scaleX: scale * (Math.sign(b.scaleX) || 1), duration: 0.9,
    }));
  }

  // Intro: bird swoops in and lands on the hero, grows, then the heading appears
  useEffect(() => {
    flyTo({ x: W() * 0.27, y: H() * 0.50 }, 1, 1.6);
    const t = setTimeout(() => { scaleAt(4.5); setHeroReady(true); }, 1650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track which section is in the middle of the screen
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.dataset.id); }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    document.querySelectorAll('[data-id]:not([data-id="footer"])').forEach((el) => io.observe(el));

    // Separate observer for footer so it triggers reliably at the bottom of the page
    const fio = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setActive('footer');
      },
      { threshold: 0.25 }
    );
    if (footerRef.current) fio.observe(footerRef.current);

    return () => { io.disconnect(); fio.disconnect(); };
  }, []);

  // Move the bird to the active section
  useEffect(() => {
    if (active === 'hero') {
      setFooterReady(false);
      if (heroReady) flyTo({ x: W() * 0.27, y: H() * 0.50 }, 4.5, 1.2);
      return;
    }
    if (active === 'footer') {
      setFooterReady(false);
      flyTo({ x: W() / 2, y: H() * 0.50 }, 1.6, 1.1);
      const t = setTimeout(() => {
        scaleAt(2.3);
        setFooterReady(true);
      }, 1150);
      return () => clearTimeout(t);
    }
    setFooterReady(false);
    const el = document.querySelector(`[data-id="${active}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    flyTo({ x: W() * 0.82, y: Math.max(100, Math.min(H() - 120, r.top + 110)) }, 1, 1.2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progressX }} aria-hidden="true" />
      <nav className="nav">
        <div className="wrap nav-inner">
          <a className="brand serif" href="#top">
            <svg className="brand-bird" viewBox="0 0 200 160" aria-hidden="true">
              <polygon points="100,78 60,40 14,22 26,48 8,60 40,72 26,92 66,88 58,110 100,88" fill="var(--bird-dark)" opacity=".9" />
              <polygon points="100,78 14,22 40,34 30,52 70,66" fill="var(--bird-main)" />
              <polygon points="100,78 140,40 186,22 174,48 192,60 160,72 174,92 134,88 142,110 100,88" fill="var(--bird-dark)" opacity=".9" />
              <polygon points="100,78 186,22 160,34 170,52 130,66" fill="var(--bird-main)" />
              <polygon points="100,62 84,78 100,126 116,78" fill="var(--bird-main)" />
              <polygon points="100,62 88,76 100,70" fill="var(--bird-light)" opacity=".95" />
              <polygon points="92,120 100,150 108,120 100,128" fill="var(--bird-dark)" />
            </svg>
            <span>Luma</span>
          </a>
          <div className="nav-links">
            <a href="#services">Services</a>
            <a href="#projects">Projects</a>
            <a href="#booking">Book</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="nav-right">
            <button className="toggle" aria-label="Turn bird sound on or off"
              onClick={() => { const next = !soundOn; setSound(next); setSoundOn(next); }}>
              Sound: {soundOn ? 'On' : 'Off'}
            </button>
            <button className="toggle" aria-label="Toggle light and dark theme"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      </nav>

      <header className="hero" id="top" data-id="hero">
        <video className="hero-bg" src="/hero.mp4" autoPlay muted loop playsInline />
        <div className="wrap hero-grid">
          <div className={`hero-copy ${heroReady ? 'show' : ''}`}>
            <h1 className="serif"><span className="accent">Ready to take</span> your business to the next level?</h1>
            <p className="lead">Websites, posters, and marketing that make people trust you.</p>
            <div className="hero-actions">
              <a className="btn hero-primary" href="#booking">Start a project</a>
              <a className="btn hero-secondary" href="#services">See services</a>
            </div>
          </div>
        </div>
      </header>

      <section className="section" id="services" data-id="services">
        <div className="wrap">
          <motion.h2 className="serif" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.65, ease: 'easeOut' }}>What we create for you</motion.h2>
          <motion.p className="muted intro" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}>Every growing business needs a clear online home and printed pieces that stand out.</motion.p>
          <div className="grid">
            {SERVICES.map((s, i) => (
              <motion.div className="card" key={s.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: 'easeOut' }}>
                <h3 className="serif">{s.title}</h3>
                <p className="muted">{s.text}</p>
                <div className="meta">{s.meta}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="projects" data-id="projects">
        <div className="wrap">
          <motion.h2 className="serif" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.65, ease: 'easeOut' }}>Work we are proud of</motion.h2>
          <div className="grid">
            {PROJECTS.map((p, i) => (
              <motion.article className="card" key={p.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: 'easeOut' }}>
                <div className="thumb" />
                <h3 className="serif">{p.title}</h3>
                <p className="muted">{p.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <Banner />
      <Booking />

      <footer className={`footer ${footerReady ? 'on' : ''}`} id="contact" data-id="footer" ref={footerRef}>
        <svg className="foot-bird-bg" viewBox="0 0 200 160" aria-hidden="true">
          <polygon points="100,78 60,40 14,22 26,48 8,60 40,72 26,92 66,88 58,110 100,88" fill="var(--bird-dark)" />
          <polygon points="100,78 14,22 40,34 30,52 70,66" fill="var(--bird-main)" opacity=".45" />
          <polygon points="100,78 140,40 186,22 174,48 192,60 160,72 174,92 134,88 142,110 100,88" fill="var(--bird-dark)" />
          <polygon points="100,78 186,22 160,34 170,52 130,66" fill="var(--bird-main)" opacity=".45" />
          <polygon points="100,62 84,78 100,126 116,78" fill="var(--bird-main)" opacity=".7" />
          <polygon points="92,120 100,150 108,120 100,128" fill="var(--bird-dark)" />
        </svg>
        <div className="wrap foot-grid">
          <div className="foot-brand">
            <div className="brand serif">Luma</div>
            <p className="muted small foot-tagline">Websites, posters, and freelance design for growing businesses.</p>
            <div className="foot-status">
              <span className="foot-status-dot" aria-hidden="true" />
              <span>Available for new projects</span>
            </div>
          </div>
          <div>
            <h5>Services</h5>
            <ul>
              <li><a href="#services">Website design</a></li>
              <li><a href="#services">Poster &amp; print</a></li>
              <li><a href="#services">Freelance marketing</a></li>
              <li><a href="#services">Brand identity</a></li>
            </ul>
          </div>
          <div>
            <h5>Studio</h5>
            <ul>
              <li><a href="#projects">Past projects</a></li>
              <li><a href="#services">Why Luma</a></li>
              <li><a href="#booking">Booking process</a></li>
              <li><a href="#booking">Start a project</a></li>
            </ul>
          </div>
          <div>
            <h5>Contact</h5>
            <ul>
              <li><a href={`mailto:${import.meta.env.VITE_CONTACT_EMAIL}`}>{import.meta.env.VITE_CONTACT_EMAIL}</a></li>
              <li>{import.meta.env.VITE_CONTACT_PHONE}</li>
              <li>Chennai, India</li>
              <li className="muted small">Mon – Sat · 10 AM – 6 PM IST</li>
            </ul>
          </div>
        </div>
        <div className="wrap foot-bottom">
          <span>© {new Date().getFullYear()} Luma. All rights reserved.</span>
          <a href="#top" className="foot-top">Back to top ↑</a>
        </div>
      </footer>

      <Bird
        x={bird.x}
        y={bird.y}
        scale={bird.scale}
        scaleX={bird.scaleX}
        rotate={bird.rotate}
        duration={bird.duration}
        message={active === 'hero' && !heroReady ? '' : GUIDE[active]?.text}
        bubbleAlign={GUIDE[active]?.align || 'left'}
      />
    </>
  );
}
