import { expect, test } from 'bun:test';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import palette from '../../theme-palette.cjs';

test('base colors, gradients and opacity modifiers work without light-dark()', async () => {
  const { root, css } = await postcss([tailwind({
    content: [{ raw: '<div class="dark bg-white/50 from-blue-50 border-white text-white text-gray-900"></div>' }],
    theme: { extend: palette.themeColors },
    plugins: [palette.palettePlugin],
  })]).process('@tailwind base; @tailwind utilities;', { from: undefined });

  function value(selector, property) {
    let result;
    root.walkRules(selector, rule => rule.walkDecls(property, decl => { result = decl.value; }));
    return result;
  }
  expect(css).not.toContain('light-dark(');
  expect(value(':root', '--palette-fill-white')).toBe('255 255 255');
  expect(value('.dark', '--palette-fill-white')).toBe('32 35 42');
  expect(value('.dark', '--palette-border-white')).toBe('52 57 66');
  expect(value('.bg-white\\/50', 'background-color')).toBe('rgb(var(--palette-fill-white) / 0.5)');
  expect(value('.from-blue-50', '--tw-gradient-from')).toContain('var(--palette-fill-blue-50)');
  expect(value('.text-gray-900', 'color')).toContain('var(--palette-text-gray-900)');
  expect(value('.text-white', 'color')).not.toContain('--palette');
});

function luminance(rgb) {
  return rgb.reduce((sum, channel, i) => {
    const c = channel / 255;
    const linear = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][i];
  }, 0);
}

function contrast(first, second) {
  const a = luminance(first), b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test('settings and transcript text stay legible at both custom tint extremes', async () => {
  const css = postcss.parse(await Bun.file(new URL('../../src/app/globals.css', import.meta.url)).text());
  let colors;
  palette.palettePlugin.handler({ addBase: rules => { colors = rules; } });

  for (const [selector, tint] of [[':root', 0], ['.dark', 255]]) {
    // Blending is monotonic per channel. Black in light mode and white in dark
    // mode give the lowest contrast of all possible user-selected colors.
    let canvas, primary;
    css.walkRules(selector, rule => {
      rule.walkDecls('--appearance-wash', ({ value }) => {
        const [r, g, b, alpha] = value.slice(5, -1).split(',').map(Number);
        canvas = [r, g, b].map(channel => Math.round(channel * alpha + tint * (1 - alpha)));
      });
      rule.walkDecls('--primary', ({ value }) => {
        const lightness = Number(value.match(/^0 0% ([\d.]+)%$/)[1]);
        primary = Array(3).fill(Math.round(255 * lightness / 100));
      });
    });
    const rgb = name => colors[selector]['--palette-' + name].split(' ').map(Number);
    for (const role of ['text-gray-700', 'text-gray-800', 'text-blue-800']) {
      expect(contrast(canvas, rgb(role))).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(primary, rgb('fill-gray-200'))).toBeGreaterThanOrEqual(3);
  }
});
