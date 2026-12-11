const colors = require('tailwindcss/colors');
const plugin = require('tailwindcss/plugin');

const families = ['gray', 'slate', 'neutral', 'zinc', 'blue', 'indigo', 'purple', 'violet',
  'red', 'rose', 'pink', 'orange', 'amber', 'yellow', 'green', 'emerald', 'teal', 'cyan', 'sky'];
const light = {};
const dark = {};

function channels(hex) {
  return [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16)).join(' ');
}

// Keep fill, foreground and border independent. A white card and white button
// text have different roles. RGB channels support Tailwind opacity modifiers.
function roleColor(name, lightHex, darkHex) {
  const key = '--palette-' + name;
  light[key] = channels(lightHex);
  dark[key] = channels(darkHex);
  return 'rgb(var(' + key + ') / <alpha-value>)';
}

function palette(role, shades) {
  return Object.fromEntries(families.map(family => [family, Object.fromEntries(
    Object.entries(shades).map(([from, to]) => [
      from, roleColor([role, family, from].join('-'), colors[family][from], colors[family][to]),
    ])
  )]));
}

const fills = palette('fill', { 50: 950, 100: 900, 200: 800, 300: 700 });
const themeColors = {
  backgroundColor: { ...fills, white: roleColor('fill-white', '#ffffff', '#20232a') },
  gradientColorStops: fills,
  textColor: { ...palette('text', { 400: 400, 500: 400, 600: 300, 700: 200, 800: 100, 900: 50, 950: 50 }),
    black: roleColor('text-black', '#000000', '#f5f5f5') },
  borderColor: { ...palette('border', { 50: 800, 100: 800, 200: 700, 300: 600, 400: 500 }),
    white: roleColor('border-white', '#ffffff', '#343942') },
};

module.exports = {
  themeColors,
  palettePlugin: plugin(({ addBase }) => addBase({ ':root': light, '.dark': dark })),
};
