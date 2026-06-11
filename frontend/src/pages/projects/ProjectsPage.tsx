import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type ProjectDto = {
  id: number;
  code: string;
  name: string;
  status: string;
  startDate: string | null;
  endDate: string | null;
};

type TaskDto = {
  id: number;
  projectId: number;
  title: string;
  status: string;
  assignedEmployeeId: number | null;
  assignedEmployeeName: string | null;
  dueDate: string | null;
};

type TimeEntryDto = {
  id: number;
  taskId: number;
  employeeId: number | null;
  employeeName: string | null;
  workDate: string;
  hours: number;
  notes: string | null;
};

type EmployeeDto = { id: number; employeeCode: string; fullName: string };

export function ProjectsPage() {
  const { accessToken } = useAuth();

  const [projects, setProjects] = useState<ProjectDto[]>([]);
  const [tasks, setTasks] = useState<TaskDto[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntryDto[]>([]);

  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [projCode, setProjCode] = useState("");
  const [projName, setProjName] = useState("");
  const [projStart, setProjStart] = useState("");
  const [projEnd, setProjEnd] = useState("");

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [taskEmployeeId, setTaskEmployeeId] = useState<number | null>(null);

  const [workDate, setWorkDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [hours, setHours] = useState<string>("1");
  const [notes, setNotes] = useState("");
  const [timeEmployeeId, setTimeEmployeeId] = useState<number | null>(null);

  const fetchEmployees = async () => {
    if (!accessToken) return;
    const data = await apiFetch<EmployeeDto[]>("/api/v1/hrm/employees", { method: "GET", token: accessToken });
    setEmployees(data);
    if (data.length > 0 && taskEmployeeId == null) setTaskEmployeeId(data[0].id);
    if (data.length > 0 && timeEmployeeId == null) setTimeEmployeeId(data[0].id);
  };

  const loadProjects = async () => {
    if (!accessToken) return;
    const data = await apiFetch<ProjectDto[]>("/api/v1/projects/projects", { method: "GET", token: accessToken });
    setProjects(data);
    if (data.length > 0 && selectedProjectId == null) setSelectedProjectId(data[0].id);
  };

  const loadTasks = async (projectId: number) => {
    const data = await apiFetch<TaskDto[]>(`/api/v1/projects/${projectId}/tasks`, { method: "GET", token: accessToken ?? undefined });
    setTasks(data);
    if (data.length > 0 && selectedTaskId == null) setSelectedTaskId(data[0].id);
  };

  const loadTimeEntries = async (taskId: number) => {
    const data = await apiFetch<TimeEntryDto[]>(`/api/v1/projects/tasks/${taskId}/time-entries`, {
      method: "GET",
      token: accessToken ?? undefined,
    });
    setTimeEntries(data);
  };

  const loadAll = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      await Promise.all([fetchEmployees(), loadProjects()]);
      if (projects.length > 0) {
        // tasks/time will be loaded by effects
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    loadAll().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    if (!selectedProjectId) return;
    apiFetch<TaskDto[]>(`/api/v1/projects/${selectedProjectId}/tasks`, {
      method: "GET",
      token: accessToken,
    })
      .then((data) => {
        setTasks(data);
        if (data.length > 0 && selectedTaskId == null) setSelectedTaskId(data[0].id);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load tasks"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId, accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    if (!selectedTaskId) return;
    apiFetch<TimeEntryDto[]>(`/api/v1/projects/tasks/${selectedTaskId}/time-entries`, {
      method: "GET",
      token: accessToken,
    })
      .then((data) => setTimeEntries(data))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load time"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTaskId, accessToken]);

  useEffect(() => {
    if (tasks.length === 0) {
      setSelectedTaskId(null);
      return;
    }
    setSelectedTaskId((prev) => (prev != null && tasks.some((t) => t.id === prev) ? prev : tasks[0].id));
  }, [tasks]);

  const employeeOptions = useMemo(
    () =>
      employees.map((e) => ({
        id: e.id,
        label: `${e.employeeCode} - ${e.fullName}`,
      })),
    [employees],
  );

  const projectIds = useMemo(() => projects.map((p) => p.id), [projects]);
  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);
  const employeeIds = useMemo(() => employeeOptions.map((o) => o.id), [employeeOptions]);

  const createProject = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const payload = {
        code: projCode,
        name: projName,
        startDate: projStart || undefined,
        endDate: projEnd || undefined,
        memo: undefined,
      };
      const created = await apiFetch<any>("/api/v1/projects/projects", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify(payload),
      });
      setProjCode("");
      setProjName("");
      setProjStart("");
      setProjEnd("");
      await loadProjects();
      setSelectedProjectId(created.id);
      setSelectedTaskId(null);
      setTasks([]);
      setTimeEntries([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create project failed");
    }
  };

  const createTask = async () => {
    if (!accessToken) return;
    if (!selectedProjectId) return;
    setError(null);
    try {
      const payload = {
        title: taskTitle,
        dueDate: taskDue || undefined,
        assignedEmployeeId: taskEmployeeId ?? undefined,
        description: undefined,
      };
      const created = await apiFetch<any>(`/api/v1/projects/${selectedProjectId}/tasks`, {
        method: "POST",
        token: accessToken,
        body: JSON.stringify(payload),
      });
      setTaskTitle("");
      setTaskDue("");
      await apiFetch<TaskDto[]>(`/api/v1/projects/${selectedProjectId}/tasks`, { method: "GET", token: accessToken });
      await loadTasks(selectedProjectId).catch(() => undefined);
      setSelectedTaskId(created.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create task failed");
    }
  };

  const addTime = async () => {
    if (!accessToken) return;
    if (!selectedTaskId) return;
    setError(null);
    try {
      await apiFetch<any>(`/api/v1/projects/tasks/${selectedTaskId}/time-entries`, {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          workDate,
          hours: Number(hours),
          notes: notes || undefined,
          employeeId: timeEmployeeId ?? undefined,
        }),
      });
      setHours("1");
      setNotes("");
      await loadTimeEntries(selectedTaskId).catch(() => undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Add time failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Projects</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {loading ? <p>Loading...</p> : null}

      <h3>Create project</h3>
      <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 8, alignItems: "center" }}>
        <label>Code</label>
        <input value={projCode} onChange={(e) => setProjCode(e.target.value)} />
        <label>Name</label>
        <input value={projName} onChange={(e) => setProjName(e.target.value)} />
        <label>Start</label>
        <input value={projStart} onChange={(e) => setProjStart(e.target.value)} />
        <label>End</label>
        <input value={projEnd} onChange={(e) => setProjEnd(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={createProject} disabled={!projCode || !projName || loading}>
          Create
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Project list</h3>
      <select
        value={selectValueForIds(selectedProjectId, projectIds)}
        onChange={(e) => {
          setSelectedProjectId(Number(e.target.value));
          setSelectedTaskId(null);
          setTimeEntries([]);
        }}
      >
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.code} - {p.name}
          </option>
        ))}
      </select>

      <h3 style={{ marginTop: 24 }}>Tasks</h3>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <select
          value={taskIds.length === 0 ? "" : selectValueForIds(selectedTaskId, taskIds)}
          onChange={(e) => setSelectedTaskId(e.target.value ? Number(e.target.value) : null)}
        >
          {tasks.length === 0 ? (
            <option value="">No tasks yet</option>
          ) : (
            tasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))
          )}
        </select>
      </div>

      <div style={{ marginTop: 12 }}>
        <h4>Create task</h4>
        <div style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 8, alignItems: "center" }}>
          <label>Title</label>
          <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
          <label>Due date</label>
          <input value={taskDue} onChange={(e) => setTaskDue(e.target.value)} />
          <label>Assigned</label>
          <select
            value={selectValueForIds(taskEmployeeId, employeeIds)}
            onChange={(e) => setTaskEmployeeId(e.target.value ? Number(e.target.value) : null)}
          >
            {employeeOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div style={{ marginTop: 12 }}>
          <button type="button" onClick={createTask} disabled={!selectedProjectId || !taskTitle}>
            Add task
          </button>
        </div>
      </div>

      <h3 style={{ marginTop: 24 }}>Time entries</h3>
      <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "center" }}>
        <label>Work date</label>
        <input value={workDate} onChange={(e) => setWorkDate(e.target.value)} />
        <label>Hours</label>
        <input value={hours} onChange={(e) => setHours(e.target.value)} />
        <label>Employee</label>
        <select
          value={selectValueForIds(timeEmployeeId, employeeIds)}
          onChange={(e) => setTimeEmployeeId(e.target.value ? Number(e.target.value) : null)}
        >
          {employeeOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <label>Notes</label>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={addTime} disabled={!selectedTaskId}>
          Add time
        </button>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16 }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Date</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Employee</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Hours</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Notes</th>
          </tr>
        </thead>
        <tbody>
          {timeEntries.map((t) => (
            <tr key={t.id}>
              <td style={{ padding: "6px 0" }}>{t.workDate}</td>
              <td style={{ padding: "6px 0" }}>{t.employeeName ?? "-"}</td>
              <td style={{ padding: "6px 0", textAlign: "right" }}>{t.hours.toFixed(2)}</td>
              <td style={{ padding: "6px 0" }}>{t.notes ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

