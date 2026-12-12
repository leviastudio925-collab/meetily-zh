export function downloadErrorMessage(reason: unknown): string {
  const error = reason instanceof Error ? reason.message : String(reason);
  const lowerError = error.toLowerCase();

  if (lowerError.includes('network') ||
    lowerError.includes('connection') ||
    lowerError.includes('timeout') ||
    lowerError.includes('failed to start download')) {
    return '网络错误，请检查网络连接';
  }

  if (lowerError.includes('status:') || lowerError.includes('http')) {
    return '服务器错误，暂时无法下载';
  }

  // Native validation errors start with "File validation failed".
  if (lowerError.includes('validation') || lowerError.includes('checksum') || lowerError.includes('invalid')) {
    return '文件校验失败，请重新下载';
  }

  if (lowerError.includes('disk') || lowerError.includes('write') || lowerError.includes('no space')) {
    return '存储错误，请检查可用磁盘空间';
  }

  if (lowerError.includes('already in progress')) return '模型正在下载，请稍候。';
  return /[\u4e00-\u9fff]/.test(error) ? error : '下载失败，请稍后重试。';
}
