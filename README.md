# Interactive Flow Gradient — React + Vite

An animated, cursor-responsive pink/purple fluid gradient, inspired by the reference video of Daniel Petho's portfolio. **This is an original approximation, not his source code.** It uses native WebGL (no Three.js or video), with real clickable HTML layered over the shader.

## Run

Requires Node.js 20.19+ (or a newer supported LTS release).

```bash
npm install
npm run dev
```

Open the local URL Vite prints, usually http://localhost:5173.

For production:

```bash
npm run build
npm run preview
```

## Reuse

Copy `src/InteractiveGradient.jsx` and `src/shaders.js` into your React project. The component expects these three CSS rules (included in `src/styles.css`):

```css
.gradient-surface { position: relative; overflow: hidden; isolation: isolate; background: linear-gradient(125deg,#fa95ad,#6c32cb,#f995a6); }
.gradient-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.gradient-content { position: relative; z-index: 1; height: 100%; pointer-events: none; }
.gradient-content a, .gradient-content button { pointer-events: auto; }
```

```jsx
<InteractiveGradient speed={1} intensity={1} paused={false} className="my-hero">
  <h1>Your content</h1>
</InteractiveGradient>
```

- `speed`: autonomous animation multiplier (default `1`).
- `intensity`: hover displacement multiplier (default `1`).
- `paused`: pauses autonomous animation, but pointer interaction still works (default `false`).
- CSS gradient fallback if WebGL isn't available.
- WebGL rendering is paused when off-screen or the browser tab is hidden.
- Respects `prefers-reduced-motion` and retains a still background.
- No external image assets. Google Fonts is optional and can be removed for an offline build.

## Fine tune the colors and ribbons

Change the `rose`, `peach`, `lilac`, `violet`, and `ink` vectors at the bottom of `src/shaders.js`. Adjust `ribbon`, `ridges`, and `darkVeins` for more or fewer purple folds. Increase `0.20` and `0.18` in the pointer warp for stronger cursor response, or adjust the smoothing in `InteractiveGradient.jsx` for slower/faster reaction.

Note: this shader approximates the visual from the provided recording and is not claimed to be the exact implementation used on the original website.


## Reusable React component

Run `npm run build` to build the library, demo, and downloadable npm archive. Import `InteractiveGradient` and `interactive-gradient-vite/style.css` from the package. Customize `colors`, `speed`, `intensity`, and `paused`. All five palette colors can also be edited in the demo.

## Header and themes

The header uses the original vector logo from https://vsupro.com/, saved locally as `public/vsupro-logo.svg`, with the wordmark/divider treatment from the Black Friday Studio project. The logo links to the portfolio. Both contact links open `mailto:vladasupro@gmail.com`.

The hero contact button uses translucent layered glass, backdrop blur, and inset highlights. The header theme button reverses page, text, control, and code-panel colors, inverts the logo, and dims the gradient while preserving its editable palette. It starts with the saved choice (or system preference) and remembers manual changes in local storage. The button supports keyboard activation and exposes its state to assistive technology.
