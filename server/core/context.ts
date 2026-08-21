import type { AuthUser } from '#shared/types/api'

export interface AppActor extends AuthUser {}

export interface RequestMeta {
  ip: string | null
  userAgent: string | null
}
