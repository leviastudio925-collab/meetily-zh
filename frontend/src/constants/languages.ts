import { languageDisplayName } from '@/lib/language-display';

// Language codes offered for audio import and retranscription.
export const LANGUAGES = [
  'zh', 'zh-Hant', 'auto', 'auto-translate', 'en', 'de', 'es', 'ru', 'ko', 'fr',
  'ja', 'pt', 'tr', 'pl', 'ca', 'nl', 'ar', 'sv', 'it', 'id',
  'hi', 'fi', 'vi', 'he', 'uk', 'el', 'ms', 'cs', 'ro', 'da',
  'hu', 'ta', 'no', 'th', 'ur', 'hr', 'bg', 'lt',
].map(code => ({ code, name: languageDisplayName(code) }));
