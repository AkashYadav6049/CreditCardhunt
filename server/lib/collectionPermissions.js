/** MongoDB collection access for admin team members (super-admin = full access). */

const ASSIGNABLE_COLLECTIONS = ['CreditCardListing', 'Blog', 'CampaignLeads', 'whatsapp.No'];

const PROTECTED_COLLECTIONS = new Set(['adminusers', 'system.profile', 'system.users']);

function normalizeCollectionPermissions(input) {
  if (!Array.isArray(input)) return [];

  const map = new Map();
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const collection = String(item.collection || '').trim();
    const access = String(item.access || '').trim();
    if (!ASSIGNABLE_COLLECTIONS.includes(collection)) continue;
    if (access !== 'read' && access !== 'write') continue;
    map.set(collection, access);
  }

  return ASSIGNABLE_COLLECTIONS.filter((name) => map.has(name)).map((collection) => ({
    collection,
    access: map.get(collection),
  }));
}

function getCollectionAccess(admin, collectionName) {
  const name = String(collectionName || '').trim();
  if (!name || PROTECTED_COLLECTIONS.has(name) || name.startsWith('system.')) {
    return admin?.role === 'super-admin' ? 'write' : 'none';
  }
  if (admin?.role === 'super-admin') return 'write';

  const entry = (admin?.collectionPermissions || []).find((p) => p.collection === name);
  return entry?.access || 'none';
}

function canReadCollection(admin, collectionName) {
  const access = getCollectionAccess(admin, collectionName);
  return access === 'read' || access === 'write';
}

function canWriteCollection(admin, collectionName) {
  return getCollectionAccess(admin, collectionName) === 'write';
}

function hasAnyDatabaseAccess(admin) {
  if (admin?.role === 'super-admin') return true;
  return (admin?.collectionPermissions || []).some((p) => p.access === 'read' || p.access === 'write');
}

function canManageCards(admin) {
  return canWriteCollection(admin, 'CreditCardListing');
}

function getPermissionsForClient(admin) {
  if (admin?.role === 'super-admin') {
    return {
      role: 'super-admin',
      databaseAccess: true,
      canManageCards: true,
      collections: ASSIGNABLE_COLLECTIONS.map((collection) => ({ collection, access: 'write' })),
    };
  }

  const collections = normalizeCollectionPermissions(admin?.collectionPermissions || []);
  return {
    role: 'team-member',
    databaseAccess: collections.length > 0,
    canManageCards: canManageCards(admin),
    collections,
  };
}

module.exports = {
  ASSIGNABLE_COLLECTIONS,
  normalizeCollectionPermissions,
  getCollectionAccess,
  canReadCollection,
  canWriteCollection,
  hasAnyDatabaseAccess,
  canManageCards,
  getPermissionsForClient,
};
