import React, { useState } from 'react';
import { afterAll, afterEach, expect, mock, test } from 'bun:test';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

const paths = ['@tauri-apps/api/core', '@tauri-apps/api/event', '@tauri-apps/plugin-os',
  '../../src/contexts/OnboardingContext'];
const originals = await Promise.all(paths.map(async path => [path, { ...await import(path) }] as const));
afterAll(() => { for (const [path, exports] of originals) mock.module(path, () => exports); });

const modelName = 'parakeet-tdt-0.6b-v3-int8';
const summary = 'gemma3:1b';
const listeners = new Map<string, (event: { payload: object }) => void>();
const invoke = mock(async (_cmd: string, _args: object) => {});
mock.module('@tauri-apps/api/core', () => ({ invoke }));
mock.module('@tauri-apps/plugin-os', () => ({ platform: () => 'windows' }));
mock.module('@tauri-apps/api/event', () => ({
  listen: async (name: string, fn: (event: { payload: object }) => void) => {
    listeners.set(name, fn);
    return () => listeners.delete(name);
  },
}));
mock.module('../../src/contexts/OnboardingContext', () => ({
  useOnboarding() {
    const [parakeetDownloaded, setParakeetDownloaded] = useState(false);
    const [summaryModelDownloaded, setSummaryModelDownloaded] = useState(false);
    return {
      parakeetDownloaded, setParakeetDownloaded, summaryModelDownloaded, setSummaryModelDownloaded,
      selectedSummaryModel: summary, startBackgroundDownloads: async () => {},
    };
  },
}));

const { Button } = await import('../../src/components/ui/button');
const { DownloadProgressStep } = await import('../../src/components/onboarding/steps/DownloadProgressStep');
let view: ReactTestRenderer;
afterEach(async () => {
  await act(async () => view.unmount());
  invoke.mockClear();
});
const emit = (name: string, payload: object) => listeners.get(name)!({ payload });
const retries = () => view.root.findAllByType('button').filter(b => b.children.includes('重试'));
const next = () => view.root.findByType(Button);

for (const status of ['error', 'cancelled']) {
  test(`both Chinese download cards route retries to their own model after ${status}`, async () => {
    await act(async () => { view = create(<DownloadProgressStep />); });
    await act(async () => {
      if (status === 'error') emit('parakeet-model-download-error', { modelName, error: '测试' });
      else emit('parakeet-model-download-progress', { modelName, status, progress: 0 });
      emit('builtin-ai-download-progress', { model: summary, status, progress: 0 });
    });
    expect(retries()).toHaveLength(2);
    expect(next().props.disabled).toBe(true);
    await act(async () => { await retries()[0].props.onClick(); });
    expect(retries()).toHaveLength(1);
    await act(async () => { await retries()[0].props.onClick(); });
    expect(invoke.mock.calls).toEqual([
      ['parakeet_retry_download', { modelName }],
      ['builtin_ai_download_model', { modelName: summary }],
    ]);
    expect(retries()).toHaveLength(0);
    await act(async () => emit('parakeet-model-download-complete', { modelName }));
    expect(next().props.disabled).toBe(false);
  });
}

test('100% transferred can still fail validation', async () => {
  await act(async () => { view = create(<DownloadProgressStep />); });
  await act(async () => {
    emit('parakeet-model-download-progress', { modelName, status: 'completed', progress: 100 });
    emit('builtin-ai-download-progress', { model: summary, status: 'downloading', progress: 100 });
  });
  expect(next().props.disabled).toBe(true);
  await act(async () => {
    emit('parakeet-model-download-error', { modelName, error: '测试' });
    emit('builtin-ai-download-progress', { model: summary, status: 'error', progress: 100, error: 'File validation failed: invalid header' });
  });
  expect(retries()).toHaveLength(2);
  expect(JSON.stringify(view.toJSON())).toContain('文件校验失败');
  expect(next().props.disabled).toBe(true);
});

test('a cancelled summary retry can be retried immediately without a false failure', async () => {
  await act(async () => { view = create(<DownloadProgressStep />); });
  await act(async () => {
    emit('builtin-ai-download-progress', { model: summary, status: 'error', error: 'network timeout', progress: 0 });
  });
  expect(JSON.stringify(view.toJSON())).toContain('网络错误');
  invoke.mockRejectedValueOnce('CANCELLED: synthetic');
  await act(async () => { await retries()[0].props.onClick(); });
  expect(JSON.stringify(view.toJSON())).toContain('下载已取消');
  expect(retries()).toHaveLength(1);
  await act(async () => { await retries()[0].props.onClick(); });
  expect(invoke).toHaveBeenCalledTimes(2);
  expect(retries()).toHaveLength(0);
});
