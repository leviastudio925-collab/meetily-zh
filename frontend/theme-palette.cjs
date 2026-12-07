const colors = require('tailwindcss/colors');

// Map utility colors by role: a dark button with white text should stay
// legible even though a white card and its gray text both change in dark mode.
function dual(light, dark) {
  const rgb = hex => [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16)).join(' ');
  return ({ opacityValue = "1" }) =>
    `light-dark(rgb(${rgb(light)} / ${opacityValue}), rgb(${rgb(dark)} / ${opacityValue}))`;
}

const families = ['gray', 'slate', 'neutral', 'zinc', 'blue', 'indigo', 'purple', 'violet',
  'red', 'rose', 'pink', 'orange', 'amber', 'yellow', 'green', 'emerald', 'teal', 'cyan', 'sky'];
function palette(shades) {
  return Object.fromEntries(families.map(name => [name, Object.fromEntries(
    Object.entries(shades).map(([light, dark]) => [light, dual(colors[name][light], colors[name][dark])])
  )]));
}
const softFills = palette({ 50: 950, 100: 900, 200: 800, 300: 700 });
module.exports = {
  backgroundColor: { ...softFills, white: dual('#ffffff', '#20232a') },
  gradientColorStops: softFills,
  textColor: { ...palette({ 400: 400, 500: 400, 600: 300, 700: 200, 800: 100, 900: 50, 950: 50 }),
    black: dual('#000000', '#f5f5f5') },
  borderColor: { ...palette({ 50: 800, 100: 800, 200: 700, 300: 600, 400: 500 }), white: dual('#ffffff', '#343942') },
};
