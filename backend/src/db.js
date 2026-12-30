const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

let embeddedMongo = null;

async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kalakriti';
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    return mongoose.connection;
  } catch (err) {
    const isDefaultLocal =
      !uri &&
      (!process.env.MONGODB_URI ||
        process.env.MONGODB_URI === 'mongodb://127.0.0.1:27017/kalakriti' ||
        process.env.MONGODB_URI === 'mongodb://localhost:27017/kalakriti');

    if (!isDefaultLocal) {
      throw err;
    }

    // No external mongod running on 27017: launch bundled MongoDB with WiredTiger persistence
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const dbPath = path.join(__dirname, '..', '.mongo-data');
    fs.mkdirSync(dbPath, { recursive: true });

    embeddedMongo = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
        dbName: 'kalakriti',
      },
    });

    const embeddedUri = embeddedMongo.getUri('kalakriti');
    console.log(`Local mongod not found on 27017; started persistent MongoDB at ${embeddedUri}`);
    await mongoose.connect(embeddedUri);
    return mongoose.connection;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (embeddedMongo) {
    await embeddedMongo.stop();
    embeddedMongo = null;
  }
}

module.exports = { connectDB, disconnectDB, mongoose };
