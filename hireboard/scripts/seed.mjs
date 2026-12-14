import { readFile } from "node:fs/promises";
import { MongoClient } from "mongodb";

// the 3 JSON files → 3 collections with the same names
const collections = ["jobs", "users", "applications"];

const client = new MongoClient(process.env.MONGODB_URI);

try {
  const db = client.db(process.env.MONGODB_DB);

  for (const name of collections) {
    // read data/jobs.json etc.
    const raw = await readFile(`data/${name}.json`, "utf-8");
    const docs = JSON.parse(raw);

    // wipe first, so running the script twice doesn't duplicate data
    await db.collection(name).deleteMany({});
    await db.collection(name).insertMany(docs);

    // our own "id" field must be unique, like a primary key
    await db.collection(name).createIndex({ id: 1 }, { unique: true });

    console.log(`Seeded ${docs.length} ${name}`);
  }
} finally {
  // a script must close the client, or Node never exits
  await client.close();
}