export type Role = "candidate" | "recruiter" | "admin";

export type JobType = "remote" | "onsite" | "hybrid";

export type ApplicationStatus =
  | "applied"
  | "shortlisted"
  | "rejected"
  | "hired";

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
};

export type Job = {
  id: string;
  title: string;
  type: JobType;
  company: string;
  location: string;
  skills: string[];
  recruiterId: string;
  createdAt: string;
};

export type Application = {
  id: string;
  jobId: string;
  candidateId: string;
  status: ApplicationStatus;
  appliedAt: string;
};

export type SafeUser = Omit<User, "password">;
