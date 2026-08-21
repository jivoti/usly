export const Permission = {
  AdminAccess: 'admin.access',
  UsersRead: 'users.read',
  UsersManage: 'users.manage',
  RolesManage: 'roles.manage',
  EventsRead: 'events.read',
  EventsWrite: 'events.write',
  EventsManage: 'events.manage',
  InvitationsWrite: 'invitations.write',
  PlansManage: 'plans.manage',
} as const

export type PermissionSlug = (typeof Permission)[keyof typeof Permission]

export const Role = {
  SuperAdmin: 'super_admin',
  Admin: 'admin',
  Support: 'support',
  User: 'user',
} as const

export const ADMIN_ROLES: string[] = [Role.SuperAdmin, Role.Admin, Role.Support]

export const PERMISSION_CATALOG: Array<{
  slug: PermissionSlug
  name: string
  group: string
}> = [
  { slug: Permission.AdminAccess, name: 'ورود به پنل مدیریت', group: 'admin' },
  { slug: Permission.UsersRead, name: 'مشاهده کاربران', group: 'users' },
  { slug: Permission.UsersManage, name: 'مدیریت کاربران', group: 'users' },
  { slug: Permission.RolesManage, name: 'مدیریت نقش‌ها', group: 'access' },
  { slug: Permission.EventsRead, name: 'مشاهده رویداد', group: 'events' },
  { slug: Permission.EventsWrite, name: 'ایجاد و ویرایش رویداد', group: 'events' },
  { slug: Permission.EventsManage, name: 'مدیریت همه رویدادها', group: 'events' },
  { slug: Permission.InvitationsWrite, name: 'مدیریت دعوت‌نامه', group: 'invitations' },
  { slug: Permission.PlansManage, name: 'مدیریت طرح‌ها', group: 'billing' },
]

export const ROLE_PERMISSIONS: Record<string, PermissionSlug[]> = {
  [Role.SuperAdmin]: [...PERMISSION_CATALOG.map((item) => item.slug)],
  [Role.Admin]: [
    Permission.AdminAccess,
    Permission.UsersRead,
    Permission.UsersManage,
    Permission.EventsRead,
    Permission.EventsWrite,
    Permission.EventsManage,
    Permission.InvitationsWrite,
    Permission.PlansManage,
  ],
  [Role.Support]: [
    Permission.AdminAccess,
    Permission.UsersRead,
    Permission.EventsRead,
    Permission.EventsManage,
  ],
  [Role.User]: [
    Permission.EventsRead,
    Permission.EventsWrite,
    Permission.InvitationsWrite,
  ],
}

export function hasPermission(
  permissions: string[],
  required: PermissionSlug,
  roles: string[] = [],
) {
  if (roles.includes(Role.SuperAdmin)) {
    return true
  }

  return permissions.includes(required)
}

export function isAdminRole(roles: string[]) {
  return roles.some((role) => ADMIN_ROLES.includes(role))
}

export function canAccessHostPanel(permissions: string[], roles: string[] = []) {
  return hasPermission(permissions, Permission.EventsWrite, roles) || roles.includes(Role.User)
}
