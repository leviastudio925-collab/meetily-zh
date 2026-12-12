'use client';

import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { invoke } from '@tauri-apps/api/core';
import { toast } from 'sonner';

const cards = [
  {
    title: '报告问题或提出功能建议',
    description: '在 GitHub 上报告问题或提出建议，帮助我们改进 Meetily。',
    links: [{ label: '打开 GitHub 议题', url: 'https://github.com/Zackriya-Solutions/meetily/issues/new/choose' }],
  },
  {
    title: '加入 Discord 社区',
    description: '与 Meetily 用户和开发者交流，提问或分享想法。',
    links: [{ label: '加入服务器', url: 'https://discord.gg/crRymMQBFH' }],
  },
  {
    title: '关注我们的社交账号',
    description: '关注 Meetily 的产品更新和社区讨论。',
    links: [
      { label: 'X', url: 'https://x.com/meetilyai/', icon: 'x' },
      { label: 'Reddit', url: 'https://www.reddit.com/r/meetily/', icon: 'reddit' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/company/106363062/', icon: 'linkedin' },
      { label: 'YouTube', url: 'https://www.youtube.com/@meetily', icon: 'youtube' },
    ],
  },
  {
    title: '正在为团队评估 Meetily？',
    description: '了解适合团队的部署与支持方案。',
    links: [{ label: '了解团队方案', url: 'https://meetily.ai/enterprise?utm_source=open-source' }],
  },
  {
    title: '需要更多功能？',
    description: 'Meetily PRO 提供说话人识别、自动会议检测，以及 API、CLI 和 MCP 接口。',
    links: [{ label: '了解 PRO 版', url: 'https://meetily.ai/pro?utm_source=open-source' }],
  },
];

async function openExternalLink(url: string) {
  try {
    await invoke('open_external_url', { url });
  } catch (error) {
    console.error('Failed to open feedback link:', error);
    toast.error('无法打开链接，请检查默认浏览器后重试。');
  }
}

export default function FeedbackPage() {
  const router = useRouter();

  return (
    <div className="h-screen overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-8 py-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 rounded text-gray-600 transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          返回
        </button>
        <h1 className="mt-6 mb-8 text-2xl font-medium text-gray-900">发送反馈</h1>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
          {cards.map(card => (
            <article key={card.title} className="flex min-h-40 flex-col rounded-lg border border-gray-200 bg-white p-5 pb-3">
              <h2 className="text-lg font-semibold leading-6 text-gray-900">{card.title}</h2>
              <p className="mt-2 text-sm leading-5 text-gray-500">{card.description}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-6">
                {card.links.map(link => (
                  <button
                    key={link.url}
                    type="button"
                    onClick={() => void openExternalLink(link.url)}
                    aria-label={`${link.label}`}
                    title={`${link.label}`}
                    className={`inline-flex min-h-11 items-center justify-center gap-1 rounded text-sm font-semibold text-gray-700 transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${'icon' in link ? 'min-w-11' : ''}`}
                  >
                    {'icon' in link ? (
                      <svg aria-hidden="true" focusable="false" className="h-5 w-5">
                        <use href={`/social-icons.svg#${link.icon}`} />
                      </svg>
                    ) : (
                      <>
                        {link.label}
                        <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                      </>
                    )}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
