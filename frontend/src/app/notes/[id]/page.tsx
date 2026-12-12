import React from 'react';
import { Clock, Users, Calendar, Tag } from 'lucide-react';

interface PageProps {
  params: {
    id: string;
  };
}

interface Note {
  title: string;
  date: string;
  time?: string;
  attendees?: string[];
  tags: string[];
  content: string;
}

export function generateStaticParams() {
  // Return all possible note IDs
  return [
    { id: 'team-sync-dec-26' },
    { id: 'product-review' },
    { id: 'project-ideas' },
    { id: 'action-items' }
  ];
}

const NotePage = ({ params }: PageProps) => {
  // This would normally come from your database
  const sampleData: Record<string, Note> = {
    'team-sync-dec-26': {
      title: '12 月 26 日团队例会',
      date: '2024-12-26',
      time: '10:00–11:00',
      attendees: ['John Doe', 'Jane Smith', 'Mike Johnson'],
      tags: ['团队例会', '每周', '产品'],
      content: `
# 会议摘要
讨论 2024 年第一季度的团队目标和项目进展。

## 会议议程
1. 同步项目进展
2. 制定 2024 年第一季度计划
3. 收集团队问题与反馈

## 主要决定
- 将移动应用开发列为第一季度的优先事项
- 确定每周举行设计评审
- 将两项新功能纳入产品规划

## 待办事项
- [ ] John：制定项目时间表
- [ ] Jane：安排设计评审会议
- [ ] Mike：更新文档

## 备注
- 讨论了当前项目遇到的瓶颈
- 回顾了客户对上一版本的反馈
- 规划了下一轮迭代的资源分配
      `
    },
    'product-review': {
      title: '产品评审',
      date: '2024-12-26',
      time: '14:00–15:00',
      attendees: ['Sarah Wilson', 'Tom Brown', 'Alex Chen'],
      tags: ['产品', '评审', '季度'],
      content: `
# 产品评审会议

## 概述
与相关各方举行季度产品评审会议。

## 讨论要点
1. 回顾第四季度的表现
2. 确定功能优先级
3. 分析客户反馈

## 待办事项
- [ ] 更新产品规划
- [ ] 安排用户研究
- [ ] 审阅竞品分析
      `
    },
    'project-ideas': {
      title: '项目构想',
      date: '2024-12-26',
      tags: ['构想', '规划'],
      content: `
# 项目构想

## 新功能
1. 用 AI 生成会议摘要
2. 集成日历
3. 团队协作工具

## 改进事项
- 增强搜索功能
- 改进笔记整理方式
- 支持实时协作
      `
    },
    'action-items': {
      title: '待办事项',
      date: '2024-12-26',
      tags: ['任务', '待办', '规划'],
      content: `
# 待办事项

## 高优先级
- [ ] 将 v2.0 部署到生产环境
- [ ] 修复严重的安全问题
- [ ] 完成用户文档

## 中优先级
- [ ] 更新依赖
- [ ] 实现错误跟踪
- [ ] 添加单元测试

## 低优先级
- [ ] 重构旧代码
- [ ] 完善代码文档
- [ ] 制定开发指南
      `
    }
  };

  const note = sampleData[params.id as keyof typeof sampleData];

  if (!note) {
    return <div className="p-8">未找到笔记</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">{note.title}</h1>
        
        <div className="flex flex-wrap gap-4 text-gray-600">
          {note.date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{note.date}</span>
            </div>
          )}
          
          {note.time && (
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{note.time}</span>
            </div>
          )}
          
          {note.attendees && (
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{note.attendees.join('、')}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          {note.tags.map((tag) => (
            <div key={tag} className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
              <Tag className="w-3 h-3" />
              {tag}
            </div>
          ))}
        </div>
      </div>

      <div className="prose prose-blue max-w-none">
        <div dangerouslySetInnerHTML={{ __html: note.content.split('\n').map(line => {
          if (line.startsWith('# ')) {
            return `<h1>${line.slice(2)}</h1>`;
          } else if (line.startsWith('## ')) {
            return `<h2>${line.slice(3)}</h2>`;
          } else if (line.startsWith('- ')) {
            return `<li>${line.slice(2)}</li>`;
          }
          return line;
        }).join('\n') }} />
      </div>
    </div>
  );
};

export default NotePage;
