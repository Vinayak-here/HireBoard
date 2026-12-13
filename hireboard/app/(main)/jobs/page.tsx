import Link from "next/link";
import { getJobs } from "@/lib/jobs";

// ISR: rebuild at most every 60s


export default async function JobsPage() {
  //direct call no fetch to out own api

  const jobs = await getJobs();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Jobs ({jobs.length})</h1>

      <ul className="space-y-3">
        {jobs.map((job) => (
          //key = stable unique id, never the array index
          <li key={job.id}>
            <Link
              href={`/jobs/${job.id}`}
              className="block rounded-lg border p-4 hover:bg-gray-50 "
            >
                <h2 className="font-semibold">{job.title}</h2>
                <p className="text-sm text-gray-600">
                {job.company} · {job.location} · {job.type}
                </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
