import type { EngineName } from '../types/geo'

export const ENGINES: EngineName[] = [
  '豆包',
  'DeepSeek',
  '文心一言',
  '通义千问',
  'Kimi',
  'ChatGPT',
]

export const ENGINE_COLORS: Record<EngineName, string> = {
  豆包: '#3b82f6',
  DeepSeek: '#6366f1',
  文心一言: '#0ea5e9',
  通义千问: '#f59e0b',
  Kimi: '#14b8a6',
  ChatGPT: '#10b981',
}

export const KEYWORD_CATEGORIES = ['核心品牌词', '行业通用词', '产品对比词', '解决方案词', '长尾问答词']
