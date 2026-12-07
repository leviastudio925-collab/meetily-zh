import { expect, mock, test } from 'bun:test';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { EditableTitle } from '../../src/components/EditableTitle';

test('confirming an input method candidate leaves the meeting title in edit mode', () => {
  const finish = mock(() => {});
  const preventDefault = mock(() => {});
  let view: ReactTestRenderer;
  act(() => {
    view = create(<EditableTitle title="会议" isEditing onStartEditing={() => {}}
      onFinishEditing={finish} onChange={() => {}} />);
  });
  try {
    const keyDown = view!.root.findByType('textarea').props.onKeyDown;
    for (const nativeEvent of [{ isComposing: true }, { isComposing: false, keyCode: 229 }]) {
      keyDown({ key: 'Enter', nativeEvent, preventDefault });
    }
    expect(finish).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();

    keyDown({ key: 'Enter', nativeEvent: { isComposing: false, keyCode: 13 }, preventDefault });
    expect(finish).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalledTimes(1);
  } finally {
    act(() => view!.unmount());
  }
});
