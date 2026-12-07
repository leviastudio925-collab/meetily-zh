import { expect, test } from 'bun:test';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { AppearanceProvider } from '../../src/contexts/AppearanceContext';
import { AppearanceSettings } from '../../src/components/AppearanceSettings';

test('appearance follows the system, respects manual mode, and restores the selected tint', async () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  const properties = new Map<string, string>();
  const values = new Map<string, string>();
  let dark = false;
  const globals = {
    window: { matchMedia: () => media },
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
    document: { documentElement: {
      classList: { toggle: (_name: string, enabled: boolean) => { dark = enabled; } },
      style: {
        setProperty: (key: string, value: string) => properties.set(key, value),
        removeProperty: (key: string) => properties.delete(key),
      },
    } },
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  let view: ReactTestRenderer | undefined;
  const mount = () => act(() => { view = create(<AppearanceProvider><AppearanceSettings /></AppearanceProvider>); });
  const choose = (mode: string) => act(() => view!.root.findByProps({ value: mode }).props.onChange());
  const system = (matches: boolean) => act(() => {
    media.matches = matches;
    media.dispatchEvent(new Event('change'));
  });
  try {
    for (const [name, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, name, { configurable: true, value });
    }
    await mount();
    await system(true);
    expect(dark).toBe(true);
    await choose('light');
    await system(false);
    await system(true);
    expect(dark).toBe(false);
    await act(() => view!.root.findByProps({ 'aria-label': '雾蓝' }).props.onClick());
    await act(() => view!.unmount());
    await mount();
    expect(dark).toBe(false);
    expect(properties.get('--appearance-tint')).toBe('#799cc0');
    await choose('system');
    expect(dark).toBe(true);
    await act(() => view!.root.findByProps({ 'aria-label': '默认' }).props.onClick());
    expect(properties.has('--appearance-tint')).toBe(false);
    expect(view!.root.findAllByProps({ type: 'file' })).toHaveLength(0);
  } finally {
    if (view) await act(() => view!.unmount());
    for (const name of Object.keys(globals)) {
      if (originals[name]) Object.defineProperty(globalThis, name, originals[name]);
      else Reflect.deleteProperty(globalThis, name);
    }
  }
});
