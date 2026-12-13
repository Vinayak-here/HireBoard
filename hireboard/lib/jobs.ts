// build fails if a client component imports this file
import "server-only";

// Next 16 Cache Components: caching is set per function
import { cacheLife } from "next/cache";

// low-level JSON reader from the db layer
import { readJSON } from "@/lib/db";

// type-only import, erased at build time
import type { Job } from "@/lib/types";

// all jobs, newest first 
export async function getJobs(): Promise<Job[]> {
  // cache this function's result (shared by pages and /api/jobs)
  "use cache";

  // refresh in the background at most about every minute
  cacheLife("minutes");

  // read jobs.json and tell TS it holds Job[]
  const jobs = await readJSON<Job[]>("jobs.json");

  // toSorted returns a NEW array (original untouched)
  // b - a = descending = newest first
  return jobs.toSorted(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

// one job by id, or undefined if not found
export async function getJobById(id: string): Promise<Job | undefined> {
  // reuse getJobs so all job logic lives in one place
  const jobs = await getJobs();

  // params are always strings, and so are our ids
  return jobs.find((job) => job.id === id);
}