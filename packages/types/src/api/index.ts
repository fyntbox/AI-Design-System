import type {
  PaginationParams,
  PaginatedMeta,
  ApiErrorDetail,
  ApiErrorEnvelope,
  OrganizationParams,
  ProjectParams,
} from '@dso/schemas'

export type {
  PaginationParams,
  PaginatedMeta,
  ApiErrorDetail,
  ApiErrorEnvelope,
  OrganizationParams,
  ProjectParams,
}

export interface PaginatedResult<T> {
  items: T[]
  meta: PaginatedMeta
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: ApiErrorEnvelope['error']
  meta?: Record<string, any>
}

