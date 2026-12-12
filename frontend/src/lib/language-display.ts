const chineseNames = new Intl.DisplayNames(['zh-CN'], { type: 'language' });

/** Display the language choices offered by Meetily, including its transcription modes. */
export function languageDisplayName(code: string): string {
  switch (code) {
    case 'auto': return '自动检测（保留原语言）';
    case 'auto-translate': return '自动检测（翻译为英语）';
    case 'zh': return '简体中文';
    case 'zh-Hant':
    case 'zh-tw': return '繁体中文';
    default:
      try {
        return chineseNames.of(code) ?? code;
      } catch (error) {
        if (error instanceof RangeError) return code;
        throw error;
      }
  }
}
