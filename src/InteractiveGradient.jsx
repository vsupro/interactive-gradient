import React, { useEffect, useRef } from 'react';
import { fragmentShader, vertexShader } from './shaders';
import { defaultColors, resolveColors, colorToRgb } from './palette';

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(error);
  }
  return shader;
}

/**
 * Interactive flowing gradient, implemented in native WebGL (no Three.js).
 * Animation stops off-screen and honors prefers-reduced-motion.
 * All pointer events are handled by the containing element so children remain clickable.
 */
export default function InteractiveGradient({ speed = 1, intensity = 1, paused = false, colors = defaultColors, className = '', children }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const palette = resolveColors(colors);
  const settingsRef = useRef(null);
  settingsRef.current = { speed, intensity, paused, colors: Object.values(palette).map(colorToRgb) };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) {
      canvas.style.display = 'none'; // CSS gradient remains as a graceful fallback.
      return undefined;
    }

    let vertex, fragment, program, buffer;
    try {
      vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
      fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
      program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    } catch (error) {
      console.error('Gradient shader failed:', error);
      canvas.style.display = 'none';
      return undefined;
    }

    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      pointer: gl.getUniformLocation(program, 'u_pointer'),
      time: gl.getUniformLocation(program, 'u_time'),
      interaction: gl.getUniformLocation(program, 'u_interaction'),
      intensity: gl.getUniformLocation(program, 'u_intensity'),
    };
    const colorUniforms = Object.keys(defaultColors).map(name => gl.getUniformLocation(program, `u_${name}`));

    let raf = 0;
    let visible = true;
    let reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let last = 0;
    let elapsed = 0;
    let pointer = { x: 0.5, y: 0.5 };
    let target = { x: 0.5, y: 0.5 };
    let interaction = 0;
    let targetInteraction = 0;

    const resize = () => {
      const rect = root.getBoundingClientRect();
      // Reduced internal pixel resolution gives an intentionally soft look and saves GPU work.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * 0.8;
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const move = e => {
      const box = root.getBoundingClientRect();
      target.x = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
      target.y = 1 - Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
      targetInteraction = 1;
    };
    const leave = () => {
      targetInteraction = 0;
      target = { x: 0.5, y: 0.5 };
    };

    const draw = (timestamp) => {
      const dt = last ? Math.min((timestamp - last) / 1000, 0.05) : 0;
      last = timestamp;
      if (!settingsRef.current.paused && !reduced) elapsed += dt * settingsRef.current.speed;
      const follow = 1 - Math.exp(-dt * 4.7);
      pointer.x += (target.x - pointer.x) * follow;
      pointer.y += (target.y - pointer.y) * follow;
      interaction += (targetInteraction - interaction) * (1 - Math.exp(-dt * 3.2));

      resize();
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform1f(uniforms.interaction, reduced ? 0 : interaction);
      gl.uniform1f(uniforms.intensity, settingsRef.current.intensity);
      colorUniforms.forEach((location, index) => gl.uniform3fv(location, settingsRef.current.colors[index]));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (visible && document.visibilityState === 'visible') raf = requestAnimationFrame(draw);
    };

    const restart = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && document.visibilityState === 'visible') raf = requestAnimationFrame(draw);
    };
    const onReducedMotion = e => { reduced = e.matches; restart(); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    }, { threshold: 0.01 });
    observer.observe(root);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', leave);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', restart);
    media.addEventListener('change', onReducedMotion);
    resize();
    restart();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', restart);
      media.removeEventListener('change', onReducedMotion);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return (
    <div ref={rootRef} className={`gradient-surface ${className}`} style={{ background: `linear-gradient(125deg, ${palette.rose} 12%, ${palette.violet} 44%, ${palette.peach} 72%, ${palette.ink})` }}>
      <canvas ref={canvasRef} className="gradient-canvas" aria-hidden="true" />
      {children && <div className="gradient-content">{children}</div>}
    </div>
  );
}
