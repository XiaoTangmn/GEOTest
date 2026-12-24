import { apiGet, apiPost } from './request'
import type {
  AnalysisResponse,
  CitationListResponse,
  CitationQuery,
  CreateKeywordPayload,
  CreateKeywordResponse,
  DateRange,
  EngineName,
  KeywordListResponse,
  KeywordQuery,
  OverviewResponse,
} from '../types/geo'
import type {
  CreateMonitorTaskPayload,
  CreateMonitorTaskResponse,
  DashboardFilter,
  DashboardResponse,
} from '../types/m1'

export const geoApi = {
  getDashboard: (filter: DashboardFilter) =>
    apiGet<DashboardResponse>('/geo/dashboard', { params: filter }),

  createMonitorTask: (payload: CreateMonitorTaskPayload) =>
    apiPost<CreateMonitorTaskResponse>('/geo/monitor-tasks', payload),

  getOverview: (range: DateRange) =>
    apiGet<OverviewResponse>('/geo/overview', { params: { range } }),

  getKeywords: (query: KeywordQuery = {}) =>
    apiGet<KeywordListResponse>('/geo/keywords', { params: query }),

  createKeyword: (payload: CreateKeywordPayload) =>
    apiPost<CreateKeywordResponse>('/geo/keywords', payload),

  getCitations: (query: CitationQuery = {}) =>
    apiGet<CitationListResponse>('/geo/citations', { params: query }),

  analyzeEngine: (engine: EngineName) =>
    apiPost<AnalysisResponse>('/geo/engines/analyze', { engine }),
}
