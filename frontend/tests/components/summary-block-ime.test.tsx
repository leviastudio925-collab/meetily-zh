import { expect, mock, test } from 'bun:test';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { BlockComponent } from '../../src/components/AISummary/Block';

test('confirming an IME candidate keeps the current summary block intact', () => {
  const split = mock((_id: string, _next: string, _type: string, _previous?: string) => {});
  const preventDefault = mock(() => {});
  const noop = () => {};
  const block = { id: 'one', type: 'text', content: '会议', color: 'gray' };
  let view: ReactTestRenderer;
  act(() => {
    view = create(<BlockComponent block={block} isSelected={false} onCreateNewBlock={split}
      onChange={noop} onTypeChange={noop} onKeyDown={noop} onContextMenu={noop}
      onMouseDown={noop} onMouseUp={noop} onMouseEnter={noop} />, {
      createNodeMock: el => el.type === 'textarea'
        ? { style: {}, scrollHeight: 20, selectionStart: 1, selectionEnd: 1 } : null,
    });
  });
  try {
    const press = view!.root.findByType('textarea').props.onKeyDown;
    for (const nativeEvent of [{ isComposing: true }, { isComposing: false, keyCode: 229 }]) {
      press({ key: 'Enter', nativeEvent, preventDefault });
    }
    expect(split).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();
    press({ key: 'Enter', nativeEvent: { keyCode: 13 }, preventDefault });
    expect(split.mock.calls).toEqual([['one', '议', 'text', '会']]);
  } finally {
    act(() => view!.unmount());
  }
});
