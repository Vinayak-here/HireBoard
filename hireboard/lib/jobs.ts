import "server-only";
import { cacheLife } from "next/cache";
import { getDb } from "@/lib/mongodb";
import type { Job } from "@/lib/types";

// hide Mongo's internal _id (ObjectId is not plain data)
const noMongoId = { projection: { _id: 0 } };

// all jobs, newest first
export async function getJobs(): Promise<Job[]> {
  "use cache";
  cacheLife("minutes");

  const db = await getDb();

  return db
    .collection<Job>("jobs")
    .find({}, noMongoId)
    // -1 = descending: the DB sorts now, not JavaScript
    .sort({ createdAt: -1 })
    .toArray();
}

// one job by id, or undefined
export async function getJobById(id: string): Promise<Job | undefined> {
  "use cache";
  cacheLife("minutes");

  const db = await getDb();

  // findOne returns null when nothing matches
  const job = await db
    .collection<Job>("jobs")
    .findOne({ id }, noMongoId);

  // keep our contract: undefined, not null
  return job ?? undefined;
}