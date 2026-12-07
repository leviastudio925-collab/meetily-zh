import { expect, mock, test } from 'bun:test';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { LanguagePickerPopover } from '../../src/components/LanguagePickerPopover';

test('Chinese and English searches select the same summary language code', async () => {
  const globals = {
    window: Object.assign(new EventTarget(), { localStorage: { getItem: () => null } }),
    document: new EventTarget(),
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  const chooseLanguage = mock((_code: string | null) => {});
  let view: ReactTestRenderer | undefined;
  try {
    for (const [name, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, name, { configurable: true, value });
    }
    await act(async () => {
      view = create(<LanguagePickerPopover value="de" onChange={chooseLanguage} onClose={() => {}} />);
    });
    for (const query of ['德语', 'GERMAN']) {
      await act(async () => {
        view!.root.findByType('input').props.onChange({ target: { value: query } });
      });
      const option = view!.root.findByType('button');
      expect(option.props['aria-pressed']).toBe(true);
      expect(option.findAllByType('span')[0].children[0]).toBe('德语');
      await act(async () => option.props.onClick());
    }
    expect(chooseLanguage.mock.calls).toEqual([['de'], ['de']]);
  } finally {
    if (view) await act(async () => view!.unmount());
    for (const name of Object.keys(globals)) {
      if (originals[name]) Object.defineProperty(globalThis, name, originals[name]);
      else Reflect.deleteProperty(globalThis, name);
    }
  }
});
