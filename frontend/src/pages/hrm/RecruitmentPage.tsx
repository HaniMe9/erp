import { useEffect, useMemo, useState } from "react";

import { HrmNav } from "../../components/HrmNav";
import { useAuth } from "../../auth/useAuth";
import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";

type DepartmentDto = { id: number; name: string };

type JobPostDto = {
  id: number;
  title: string;
  departmentId: number | null;
  departmentName: string | null;
  employmentType: string | null;
  location: string | null;
  status: string;
  description: string | null;
  createdAt: string;
};

type ApplicantDto = {
  id: number;
  jobPostId: number;
  jobTitle: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  cvUrl: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
};

export function RecruitmentPage() {
  const { accessToken } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [posts, setPosts] = useState<JobPostDto[]>([]);
  const [applicants, setApplicants] = useState<ApplicantDto[]>([]);

  const [postTitle, setPostTitle] = useState("");
  const [postDepartmentId, setPostDepartmentId] = useState<number | null>(null);
  const [postEmploymentType, setPostEmploymentType] = useState<string>("FULL_TIME");
  const [postLocation, setPostLocation] = useState("");
  const [postStatus, setPostStatus] = useState<string>("OPEN");
  const [postDescription, setPostDescription] = useState("");

  const [selectedJobPostId, setSelectedJobPostId] = useState<number | null>(null);

  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantCvUrl, setApplicantCvUrl] = useState("");
  const [applicantStatus, setApplicantStatus] = useState<string>("APPLIED");
  const [applicantNotes, setApplicantNotes] = useState("");

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const [deps, jobPosts] = await Promise.all([
        apiFetch<DepartmentDto[]>("/api/v1/hrm/departments", { method: "GET", token: accessToken }),
        apiFetch<JobPostDto[]>("/api/v1/hrm/recruitment/job-posts", { method: "GET", token: accessToken }),
      ]);
      setDepartments(deps);
      setPosts(jobPosts);
      if (deps.length > 0 && postDepartmentId == null) setPostDepartmentId(deps[0].id);
      if (jobPosts.length > 0 && selectedJobPostId == null) setSelectedJobPostId(jobPosts[0].id);
      if (jobPosts.length === 0) setSelectedJobPostId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load recruitment data");
    }
  };

  const loadApplicants = async (jobPostId: number | null) => {
    if (!accessToken) return;
    setError(null);
    try {
      const qs = jobPostId ? `?jobPostId=${encodeURIComponent(String(jobPostId))}` : "";
      const list = await apiFetch<ApplicantDto[]>(`/api/v1/hrm/recruitment/applicants${qs}`, { method: "GET", token: accessToken });
      setApplicants(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load applicants");
    }
  };

  useEffect(() => {
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  useEffect(() => {
    loadApplicants(selectedJobPostId).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedJobPostId, accessToken]);

  const departmentIds = useMemo(() => departments.map((d) => d.id), [departments]);
  const postIds = useMemo(() => posts.map((p) => p.id), [posts]);

  const createJobPost = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const created = await apiFetch<JobPostDto>("/api/v1/hrm/recruitment/job-posts", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          title: postTitle,
          departmentId: postDepartmentId || undefined,
          employmentType: postEmploymentType || undefined,
          location: postLocation || undefined,
          status: postStatus,
          description: postDescription || undefined,
        }),
      });
      setPostTitle("");
      setPostLocation("");
      setPostDescription("");
      setPosts((prev) => [created, ...prev]);
      setSelectedJobPostId(created.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create job post");
    }
  };

  const createApplicant = async () => {
    if (!accessToken || !selectedJobPostId) return;
    setError(null);
    try {
      const created = await apiFetch<ApplicantDto>("/api/v1/hrm/recruitment/applicants", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          jobPostId: selectedJobPostId,
          fullName: applicantName,
          email: applicantEmail || undefined,
          phone: applicantPhone || undefined,
          cvUrl: applicantCvUrl || undefined,
          status: applicantStatus,
          notes: applicantNotes || undefined,
        }),
      });
      setApplicantName("");
      setApplicantEmail("");
      setApplicantPhone("");
      setApplicantCvUrl("");
      setApplicantNotes("");
      setApplicants((prev) => [created, ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create applicant");
    }
  };

  return (
    <div className="hrm-overview-page">
      <h1 className="hrm-overview-title">Recruitment</h1>
      <HrmNav />
      {error ? <p className="employees-error">{error}</p> : null}

      <section className="hrm-overview-section">
        <h2>Create job post</h2>
        <div className="employees-create-grid">
          <label htmlFor="jobTitle">Title</label>
          <input id="jobTitle" value={postTitle} onChange={(e) => setPostTitle(e.target.value)} placeholder="Accountant" />

          <label htmlFor="jobDept">Department</label>
          {departments.length === 0 ? (
            <select id="jobDept" disabled aria-label="Department" value="">
              <option value="">No departments</option>
            </select>
          ) : (
            <select
              id="jobDept"
              aria-label="Department"
              value={selectValueForIds(postDepartmentId, departmentIds)}
              onChange={(e) => setPostDepartmentId(Number(e.target.value))}
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}

          <label htmlFor="jobType">Employment type</label>
          <select id="jobType" aria-label="Employment type" value={postEmploymentType} onChange={(e) => setPostEmploymentType(e.target.value)}>
            <option value="FULL_TIME">FULL_TIME</option>
            <option value="PART_TIME">PART_TIME</option>
            <option value="CONTRACT">CONTRACT</option>
          </select>

          <label htmlFor="jobLocation">Location</label>
          <input id="jobLocation" value={postLocation} onChange={(e) => setPostLocation(e.target.value)} placeholder="Addis Ababa" />

          <label htmlFor="jobStatus">Status</label>
          <select id="jobStatus" aria-label="Job status" value={postStatus} onChange={(e) => setPostStatus(e.target.value)}>
            <option value="OPEN">OPEN</option>
            <option value="CLOSED">CLOSED</option>
          </select>

          <label htmlFor="jobDesc">Description</label>
          <textarea
            id="jobDesc"
            value={postDescription}
            onChange={(e) => setPostDescription(e.target.value)}
            rows={4}
            className="departments-bulk-textarea"
            placeholder="Responsibilities, requirements..."
          />
        </div>
        <div className="employees-create-actions">
          <button type="button" onClick={createJobPost} disabled={!postTitle.trim()}>
            Create
          </button>
        </div>
      </section>

      <section className="hrm-overview-section">
        <h2>Job posts</h2>
        {posts.length === 0 ? (
          <p className="form-hint">No job posts yet.</p>
        ) : (
          <table className="employees-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Department</th>
                <th>Type</th>
                <th>Location</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id}>
                  <td>{p.title}</td>
                  <td>{p.departmentName ?? "-"}</td>
                  <td>{p.employmentType ?? "-"}</td>
                  <td>{p.location ?? "-"}</td>
                  <td>{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="hrm-overview-section">
        <h2>Applicants</h2>

        <div className="employees-create-grid">
          <label htmlFor="appJob">Job post</label>
          {posts.length === 0 ? (
            <select id="appJob" disabled aria-label="Job post" value="">
              <option value="">No job posts</option>
            </select>
          ) : (
            <select
              id="appJob"
              aria-label="Job post"
              value={selectValueForIds(selectedJobPostId, postIds)}
              onChange={(e) => setSelectedJobPostId(Number(e.target.value))}
            >
              {posts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          )}

          <label htmlFor="appName">Full name</label>
          <input id="appName" value={applicantName} onChange={(e) => setApplicantName(e.target.value)} />

          <label htmlFor="appEmail">Email</label>
          <input id="appEmail" type="email" value={applicantEmail} onChange={(e) => setApplicantEmail(e.target.value)} />

          <label htmlFor="appPhone">Phone</label>
          <input id="appPhone" value={applicantPhone} onChange={(e) => setApplicantPhone(e.target.value)} />

          <label htmlFor="appCv">CV URL</label>
          <input id="appCv" value={applicantCvUrl} onChange={(e) => setApplicantCvUrl(e.target.value)} placeholder="https://..." />

          <label htmlFor="appStatus">Status</label>
          <select id="appStatus" aria-label="Applicant status" value={applicantStatus} onChange={(e) => setApplicantStatus(e.target.value)}>
            <option value="APPLIED">APPLIED</option>
            <option value="SHORTLISTED">SHORTLISTED</option>
            <option value="INTERVIEW">INTERVIEW</option>
            <option value="OFFERED">OFFERED</option>
            <option value="HIRED">HIRED</option>
            <option value="REJECTED">REJECTED</option>
          </select>

          <label htmlFor="appNotes">Notes</label>
          <input id="appNotes" value={applicantNotes} onChange={(e) => setApplicantNotes(e.target.value)} />
        </div>
        <div className="employees-create-actions">
          <button type="button" onClick={createApplicant} disabled={!selectedJobPostId || !applicantName.trim()}>
            Add applicant
          </button>
        </div>

        {applicants.length === 0 ? (
          <p className="form-hint">No applicants yet.</p>
        ) : (
          <table className="employees-table">
            <thead>
              <tr>
                <th>Job</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applicants.map((a) => (
                <tr key={a.id}>
                  <td>{a.jobTitle}</td>
                  <td>{a.fullName}</td>
                  <td>{a.email ?? "-"}</td>
                  <td>{a.phone ?? "-"}</td>
                  <td>{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

