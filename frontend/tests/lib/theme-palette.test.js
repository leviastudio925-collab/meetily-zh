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
