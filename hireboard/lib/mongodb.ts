// connection string is a secret: server only
import "server-only";
import { MongoClient, type Db } from "mongodb";

// read secrets from .env.local
const uri = process.env.MONGODB_URI;

// fail fast with a clear message instead of a confusing driver error
if (!uri) {
  throw new Error("Missing MONGODB_URI in .env.local");
}

// globalThis survives hot reload, so we store the client there in dev
const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
};

// reuse the existing client, or create one
const client = globalForMongo._mongoClient ?? new MongoClient(uri);

// only cache on global in dev (prod has no hot reload)
if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClient = client;
}

// the rest of the app only ever calls this
export async function getDb(): Promise<Db> {
  // the driver connects automatically on first use
  return client.db(process.env.MONGODB_DB);
}