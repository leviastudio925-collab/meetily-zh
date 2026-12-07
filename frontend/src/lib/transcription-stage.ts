const stageLabels: Record<string, string> = {
  copying: '复制文件',
  decoding: '解码音频',
  resampling: '转换采样率',
  vad: '检测语音',
  transcribing: '语音转写',
  saving: '保存',
  complete: '已完成',
};

export function transcriptionStageLabel(stage: string): string {
  return stageLabels[stage] ?? '处理中';
}
