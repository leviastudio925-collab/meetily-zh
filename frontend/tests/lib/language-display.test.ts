import { expect, test } from 'bun:test';
import { languageDisplayName } from '../../src/lib/language-display';

test('invalid saved language codes remain readable and valid codes are localized', () => {
  expect(languageDisplayName('custom_language')).toBe('custom_language');
  expect(languageDisplayName('')).toBe('');
  expect(languageDisplayName('de')).toBe('德语');
});
