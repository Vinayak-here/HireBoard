// add this import at the top
import { getJobById } from "@/lib/jobs";
import { notFound } from "next/navigation";
import { Suspense } from "react";

// outer page: NOT async, never touches params itself
export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Suspense fallback={<p className="text-gray-500">Loading job…</p>}>
        {/* pass the Promise down, unawaited */}
        <JobDetails params={params} />
      </Suspense>
    </main>
  );
}

// inner component: async, awaits params INSIDE Suspense
async function JobDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJobById(id);

  if (!job) {
    notFound();
  }

  return (
    <>
      <h1 className="text-3xl font-bold">{job.title}</h1>

      <p className="mt-2 text-gray-600">
        {job.company} · {job.location} · {job.type}
      </p>

      <h2 className="mt-6 mb-2 font-semibold">Skills</h2>

      <ul className="flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <li key={skill} className="rounded-full bg-gray-100 px-3 py-1 text-sm">
            {skill}
          </li>
        ))}
      </ul>
    </>
  );
}