import { getJobs } from "@/lib/jobs";

export async function GET(){
    const jobs = await getJobs();

    return Response.json(jobs)
}