# Interactive Flow Gradient — React + Vite

An animated, cursor-responsive fluid gradient. It uses native WebGL (no Three.js or video).

[![Explore Live Demo](https://img.shields.io/badge/EXPLORE-LIVE_DEMO-242424?style=for-the-badge&logo=github&logoColor=white)](https://vsupro.github.io/interactive-gradient/)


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


## Reusable React component

Run `npm run build` to build the library, demo, and downloadable npm archive. Import `InteractiveGradient` and `interactive-gradient-vite/style.css` from the package. Customize `colors`, `speed`, `intensity`, and `paused`. All five palette colors can also be edited in the demo.
