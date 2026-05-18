const express = require('express');
const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const { requireAuth } = require('../middleware/auth');
const { canReadCollection, canWriteCollection, ASSIGNABLE_COLLECTIONS } = require('../lib/collectionPermissions');

const router = express.Router();

const HIDDEN_COLLECTION_PREFIXES = ['system.'];
const SAMPLE_PROJECTION = {
  passwordHash: 0,
  __v: 0,
};

function isCollectionVisible(name) {
  return !HIDDEN_COLLECTION_PREFIXES.some((prefix) => name.startsWith(prefix));
}

function tryObjectId(id) {
  try {
    return new ObjectId(String(id));
  } catch {
    return null;
  }
}

function sanitizePayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }
  const clone = { ...body };
  delete clone._id;
  delete clone.__v;
  delete clone.passwordHash;
  return clone;
}

function getDb(res) {
  const db = mongoose.connection.db;
  if (!db) {
    res.status(503).json({ success: false, error: 'Database is not connected yet' });
    return null;
  }
  return db;
}

async function assertCollectionExists(db, name, res) {
  if (!name || !isCollectionVisible(name)) {
    res.status(400).json({ success: false, error: 'Invalid collection name' });
    return false;
  }
  const collections = await db.listCollections({ name }).toArray();
  if (collections.length === 0) {
    res.status(404).json({ success: false, error: 'Collection not found' });
    return false;
  }
  return true;
}

router.use(requireAuth);

router.get('/assignable-collections', (req, res) => {
  res.json({ success: true, data: ASSIGNABLE_COLLECTIONS });
});

router.get('/overview', async (req, res) => {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(503).json({ success: false, error: 'Database is not connected yet' });
    }

    const collections = await db.listCollections().toArray();
    const visible = collections.filter((c) => isCollectionVisible(c.name));

    const data = await Promise.all(
      visible.map(async (c) => {
        const count = await db.collection(c.name).estimatedDocumentCount();
        return { name: c.name, count };
      })
    );

    data.sort((a, b) => a.name.localeCompare(b.name));

    const allowedCollections = data.filter((c) => canReadCollection(req.admin, c.name));

    res.json({
      success: true,
      data: {
        database: db.databaseName,
        host: mongoose.connection.host,
        collections: allowedCollections,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/collection/:name', async (req, res) => {
  try {
    const db = getDb(res);
    if (!db) return;

    const name = String(req.params.name || '').trim();
    if (!(await assertCollectionExists(db, name, res))) return;
    if (!canReadCollection(req.admin, name)) {
      return res.status(403).json({ success: false, error: `No read access to "${name}"` });
    }

    const limit = Math.max(1, Math.min(200, Number(req.query.limit) || 25));
    const page = Math.max(1, Number(req.query.page) || 1);
    const skip = (page - 1) * limit;
    const search = String(req.query.search || '').trim();

    let filter = {};
    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(safe, 'i');
      filter = {
        $or: [
          { name: rx },
          { title: rx },
          { bank: rx },
          { slug: rx },
          { subtitle: rx },
          { number: rx },
          { email: rx },
        ],
      };
    }

    const col = db.collection(name);
    const [total, docs] = await Promise.all([
      col.countDocuments(filter),
      col
        .find(filter, { projection: SAMPLE_PROJECTION })
        .sort({ updatedAt: -1, createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
    ]);

    res.json({
      success: true,
      data: {
        collection: name,
        total,
        page,
        limit,
        pages: Math.max(1, Math.ceil(total / limit)),
        docs,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/collection/:name/:id', async (req, res) => {
  try {
    const db = getDb(res);
    if (!db) return;

    const name = String(req.params.name || '').trim();
    if (!(await assertCollectionExists(db, name, res))) return;
    if (!canReadCollection(req.admin, name)) {
      return res.status(403).json({ success: false, error: `No read access to "${name}"` });
    }

    const oid = tryObjectId(req.params.id);
    if (!oid) return res.status(400).json({ success: false, error: 'Invalid document id' });

    const doc = await db.collection(name).findOne({ _id: oid }, { projection: SAMPLE_PROJECTION });
    if (!doc) return res.status(404).json({ success: false, error: 'Document not found' });

    res.json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/collection/:name', async (req, res) => {
  try {
    const db = getDb(res);
    if (!db) return;

    const name = String(req.params.name || '').trim();
    if (!(await assertCollectionExists(db, name, res))) return;
    if (!canWriteCollection(req.admin, name)) {
      return res.status(403).json({ success: false, error: `No write access to "${name}"` });
    }

    const payload = sanitizePayload(req.body);
    if (!payload || Object.keys(payload).length === 0) {
      return res.status(400).json({ success: false, error: 'Document body must be a non-empty object' });
    }

    const now = new Date();
    payload.createdAt = payload.createdAt ? new Date(payload.createdAt) : now;
    payload.updatedAt = now;

    const result = await db.collection(name).insertOne(payload);
    const inserted = await db
      .collection(name)
      .findOne({ _id: result.insertedId }, { projection: SAMPLE_PROJECTION });

    res.status(201).json({ success: true, data: inserted });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.patch('/collection/:name/:id', async (req, res) => {
  try {
    const db = getDb(res);
    if (!db) return;

    const name = String(req.params.name || '').trim();
    if (!(await assertCollectionExists(db, name, res))) return;
    if (!canWriteCollection(req.admin, name)) {
      return res.status(403).json({ success: false, error: `No write access to "${name}"` });
    }

    const oid = tryObjectId(req.params.id);
    if (!oid) return res.status(400).json({ success: false, error: 'Invalid document id' });

    const payload = sanitizePayload(req.body);
    if (!payload || Object.keys(payload).length === 0) {
      return res.status(400).json({ success: false, error: 'Document body must be a non-empty object' });
    }
    payload.updatedAt = new Date();

    const result = await db
      .collection(name)
      .findOneAndUpdate(
        { _id: oid },
        { $set: payload },
        { returnDocument: 'after', projection: SAMPLE_PROJECTION }
      );

    const updated = result?.value ?? result;
    if (!updated || !updated._id) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.delete('/collection/:name/:id', async (req, res) => {
  try {
    const db = getDb(res);
    if (!db) return;

    const name = String(req.params.name || '').trim();
    if (!(await assertCollectionExists(db, name, res))) return;
    if (!canWriteCollection(req.admin, name)) {
      return res.status(403).json({ success: false, error: `No write access to "${name}"` });
    }

    const oid = tryObjectId(req.params.id);
    if (!oid) return res.status(400).json({ success: false, error: 'Invalid document id' });

    const result = await db.collection(name).deleteOne({ _id: oid });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    res.json({ success: true, data: { _id: req.params.id, deleted: true } });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
