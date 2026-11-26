export const defaultColors = {
  rose: '#f6749d',
  peach: '#ff9dac',
  lilac: '#af78bf',
  violet: '#571dc4',
  ink: '#300b87',
};

export function resolveColors(colors = {}) {
  return Object.fromEntries(Object.entries(defaultColors).map(([name, fallback]) => [
    name,
    /^#[0-9a-f]{6}$/i.test(colors[name]) ? colors[name] : fallback,
  ]));
}

export function colorToRgb(hex) {
  return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16) / 255);
}
