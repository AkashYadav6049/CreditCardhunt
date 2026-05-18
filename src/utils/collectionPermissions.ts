export const ASSIGNABLE_COLLECTIONS = [
  'CreditCardListing',
  'Blog',
  'CampaignLeads',
  'whatsapp.No',
] as const;

export type CollectionAccessLevel = 'none' | 'read' | 'write';

export interface CollectionPermission {
  collection: string;
  access: 'read' | 'write';
}

export function emptyPermissionMap(): Record<string, CollectionAccessLevel> {
  return Object.fromEntries(ASSIGNABLE_COLLECTIONS.map((c) => [c, 'none'])) as Record<string, CollectionAccessLevel>;
}

export function permissionsArrayToMap(perms?: CollectionPermission[]): Record<string, CollectionAccessLevel> {
  const map = emptyPermissionMap();
  for (const p of perms || []) {
    if (ASSIGNABLE_COLLECTIONS.includes(p.collection as (typeof ASSIGNABLE_COLLECTIONS)[number])) {
      map[p.collection] = p.access;
    }
  }
  return map;
}

export function permissionsMapToArray(map: Record<string, CollectionAccessLevel>): CollectionPermission[] {
  return Object.entries(map)
    .filter(([, access]) => access === 'read' || access === 'write')
    .map(([collection, access]) => ({ collection, access: access as 'read' | 'write' }));
}

export function hasDatabaseAccess(user: {
  role?: string;
  databaseAccess?: boolean;
  collectionPermissions?: CollectionPermission[];
}): boolean {
  if (user.role === 'super-admin') return true;
  if (user.databaseAccess) return true;
  return (user.collectionPermissions || []).some((p) => p.access === 'read' || p.access === 'write');
}

export function canManageCards(user: {
  role?: string;
  canManageCards?: boolean;
  collectionPermissions?: CollectionPermission[];
}): boolean {
  if (user.role === 'super-admin') return true;
  if (user.canManageCards) return true;
  return user.collectionPermissions?.some((p) => p.collection === 'CreditCardListing' && p.access === 'write') ?? false;
}

export function canWriteBlog(user: {
  role?: string;
  collectionPermissions?: CollectionPermission[];
}): boolean {
  if (user.role === 'super-admin') return true;
  return user.collectionPermissions?.some((p) => p.collection === 'Blog' && p.access === 'write') ?? false;
}

export function canWriteCollection(
  permissions: CollectionPermission[] | undefined,
  collectionName: string,
  role?: string
): boolean {
  if (role === 'super-admin') return true;
  return permissions?.some((p) => p.collection === collectionName && p.access === 'write') ?? false;
}

export function formatPermissionSummary(perms?: CollectionPermission[]): string {
  if (!perms?.length) return 'No database access';
  return perms.map((p) => `${p.collection}: ${p.access}`).join(', ');
}
