import React, { useEffect, useState } from 'react';
import InteractiveGradient from './InteractiveGradient';
import { defaultColors } from './palette';
import './styles.css';

export default function App() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#151219' : '#fcf8f8');
    try { localStorage.setItem('gradient-theme', theme); } catch { /* Theme still works when storage is unavailable. */ }
  }, [theme]);

  const [speed, setSpeed] = useState(1);
  const [intensity, setIntensity] = useState(1);
  const [paused, setPaused] = useState(false);
  const [colors, setColors] = useState(defaultColors);

  return (
    <main className="page" id="home">
      <header className="topbar">
        <a className="brand" href="https://vsupro.com" aria-label="vsupro — Studio / Motion">
          <img className="brand-logo" src={`${import.meta.env.BASE_URL}vsupro-logo.svg`} alt="vsupro" width="104" height="27" />
          <span className="brand-divider" aria-hidden="true" />
          <span>Studio / Motion</span>
        </a>
        <nav className="top-links" aria-label="Main navigation">
          <a href="#controls">Customize</a><a href="mailto:vladasupro@gmail.com">Let's talk ↗</a>
          <button type="button" className="theme-toggle" aria-label="Dark theme" aria-pressed={theme === 'dark'} title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              {theme === 'dark' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" /></> : <path d="M20.8 13a9 9 0 0 1-9.8-9.8A9 9 0 1 0 20.8 13Z" />}
            </svg>
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </nav>
      </header>

      <InteractiveGradient speed={speed} intensity={intensity} paused={paused} colors={colors} className="hero" >
        <div className="hero-copy">
          <div className="eyebrow">INTERACTIVE GRADIENT / 001</div>
          <h1>Wanna create<br/>something <strong>awesome</strong><br/>together?</h1>
        </div>
        <div className="hero-bottom">
          <span>Move your cursor to interact with the colors.</span>
          <a href="mailto:vladasupro@gmail.com" className="hero-button">✳ &nbsp; Let’s talk &nbsp; ✳</a>
        </div>
      </InteractiveGradient>

      <section className="controls" id="controls" aria-label="Gradient settings">
        <div className="section-title"><span>PLAYGROUND</span><p>A flowing gradient with a mind of its own.</p></div>
        <div className="settings">
          <label className="setting">Motion speed <span>{speed.toFixed(1)}×</span><input type="range" min="0.1" max="2.5" step="0.1" value={speed} onChange={e => setSpeed(Number(e.target.value))}/></label>
          <label className="setting">Cursor influence <span>{intensity.toFixed(1)}×</span><input type="range" min="0" max="2.5" step="0.1" value={intensity} onChange={e => setIntensity(Number(e.target.value))}/></label>
          <button type="button" className="pause-button" onClick={() => setPaused(p => !p)}>{paused ? '▶ Resume motion' : 'Ⅱ Pause motion'}</button>
          <fieldset className="palette-controls">
            <legend>Gradient colors</legend>
            <div className="color-swatches">
              {Object.entries(colors).map(([name, value]) => (
                <label className="color-setting" key={name}>
                  <input type="color" value={value} aria-label={`${name} gradient color`} onChange={e => setColors(current => ({ ...current, [name]: e.target.value }))} />
                  <span>{name}</span><code>{value}</code>
                </label>
              ))}
            </div>
            <button type="button" className="reset-colors" onClick={() => setColors(defaultColors)}>Reset colors</button>
          </fieldset>
        </div>
      </section>
      <section className="reuse" aria-labelledby="reuse-title">
        <div className="reuse-copy">
          <span className="eyebrow">MAKE IT YOURS</span>
          <h2 id="reuse-title">Bring this gradient to your project.</h2>
          <p>A small React component with your own colors, motion, and content. Includes source files, TypeScript types, and an MIT license.</p>
          <a className="download-button" href={`${import.meta.env.BASE_URL}downloads/interactive-gradient.tgz`} download>Download React component ↗</a>
          <p className="download-note">Run <code>npm run build</code> to generate the download when developing locally.</p>
        </div>
        <div className="reuse-example">
          <p>Install the downloaded package in your React project:</p>
          <pre><code>npm install ./interactive-gradient.tgz</code></pre>
          <pre><code>{`import { InteractiveGradient } from 'interactive-gradient-vite';
import 'interactive-gradient-vite/style.css';

<InteractiveGradient
  colors={{ rose: '${colors.rose}', violet: '${colors.violet}' }}
  speed={${speed.toFixed(1)}}
  intensity={${intensity.toFixed(1)}}
  paused={${paused}}
  className="my-gradient"
>
  <h1>Your next idea.</h1>
</InteractiveGradient>`}</code></pre>
          <p>Give <code>.my-gradient</code> a height, for example <code>min-height: 480px</code>. All five colors are customizable.</p>
        </div>
      </section>
      <footer className="footer"><span>Built with React + Vite + native WebGL</span><span>Native WebGL. Live color controls.</span></footer>
    </main>
  );
}
