const { MongoClient } = require('mongodb');

const LOCAL_URI = process.env.LOCAL_MONGO_URI || 'mongodb://127.0.0.1:27017/job-board-platform';
const ATLAS_URI = process.env.ATLAS_MONGO_URI;
const DB_NAME = process.env.MONGO_DB_NAME || 'job-board-platform';

if (!ATLAS_URI) {
  console.error('ATLAS_MONGO_URI is required.');
  process.exit(1);
}

const systemCollections = new Set(['system.views']);

async function main() {
  const localClient = new MongoClient(LOCAL_URI);
  const atlasClient = new MongoClient(ATLAS_URI);

  await localClient.connect();
  await atlasClient.connect();

  const localDb = localClient.db(DB_NAME);
  const atlasDb = atlasClient.db(DB_NAME);

  const collections = await localDb.listCollections().toArray();
  const report = [];

  for (const collectionInfo of collections) {
    const name = collectionInfo.name;

    if (systemCollections.has(name) || name.startsWith('system.')) {
      continue;
    }

    const localCollection = localDb.collection(name);
    const atlasCollection = atlasDb.collection(name);
    const docs = await localCollection.find({}).toArray();

    await atlasCollection.deleteMany({});

    if (docs.length > 0) {
      await atlasCollection.insertMany(docs, { ordered: false });
    }

    const indexes = await localCollection.indexes();
    for (const index of indexes) {
      if (index.name === '_id_') {
        continue;
      }

      const { key, name: indexName, v, ns, ...options } = index;
      await atlasCollection.createIndex(key, {
        ...options,
        name: indexName,
      });
    }

    report.push({ collection: name, documents: docs.length });
  }

  console.table(report);
  await localClient.close();
  await atlasClient.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
