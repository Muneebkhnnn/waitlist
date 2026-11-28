import { MongoClient } from "mongodb";

const g = globalThis;

// Connects lazily so a missing/wrong env var becomes a normal API error, not a crashed route
export async function getWaitlist() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local and restart `npm run dev`.");

  if (!g._mongoClientPromise) {
    const p = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect();
    p.catch(() => { g._mongoClientPromise = null; }); // allow retry after a failed connect
    g._mongoClientPromise = p;
  }
  const client = await g._mongoClientPromise;
  const col = client.db().collection("waitlist");
  await col.createIndex({ email: 1 }, { unique: true });
  return col;
}
