import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChunkProgressDisplay } from '../../src/components/ChunkProgressDisplay';

test('progress labels are Chinese and the transcript preview retains the spoken language', () => {
  const preview = 'The next milestone is Friday.';
  const html = renderToStaticMarkup(
    <ChunkProgressDisplay progress={{
      total_chunks: 2,
      completed_chunks: 1,
      processing_chunks: 1,
      failed_chunks: 0,
      chunks: [
        { chunk_id: 1, status: 'completed', text_preview: preview },
        { chunk_id: 2, status: 'processing' },
      ],
    }} />,
  );

  expect(html).toContain('处理进度');
  expect(html).toContain('50%');
  expect(html).toContain(preview);
});
