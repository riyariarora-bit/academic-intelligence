
const configuredApiUrl =
  import.meta.env.VITE_API_URL || "http://localhost:5000";
const normalizedApiUrl = configuredApiUrl.replace(/\/+$/, "");
const API_BASE_URL = normalizedApiUrl.endsWith("/api")
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`;

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("ai_token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("ai_token");
      localStorage.removeItem("ai_user");
      window.dispatchEvent(new CustomEvent("learnwise-auth-expired"));
    }

    throw new Error(
      data.error || data.message || `Request failed: ${response.status}`
    );
  }

  return data;
}

export async function login(email, password) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  localStorage.setItem("ai_token", data.token);
  if (data.user) {
    localStorage.setItem("ai_user", JSON.stringify(data.user));
  }

  return data.user;
}

export async function register({ name, email, password, role = "student" }) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password, role }),
  });
}

export async function getCompetencies() {
  return apiRequest("/competencies");
}

export async function getMastery() {
  return apiRequest("/mastery");
}

export async function getMisconceptions() {
  return apiRequest("/misconceptions");
}

export async function startDiagnostic() {
  return apiRequest("/diagnostics/start", { method: "POST" });
}

export async function startPractice(competencyCode) {
  return apiRequest("/practice/start", { method: "POST", body: JSON.stringify({ competencyCode }) });
}

export async function finishAttempt(attemptId) {
  return apiRequest(`/diagnostics/${attemptId}/finish`, { method: "POST" });
}

export async function getLabReadings() { return apiRequest("/lab/ohms-law"); }

export async function saveLabReading(voltage, current) {
  return apiRequest("/lab/ohms-law", { method: "POST", body: JSON.stringify({ voltage: Number(voltage), current: Number(current) }) });
}

export async function createLessonPlan(payload) {
  return apiRequest("/lesson-plans", { method: "POST", body: JSON.stringify(payload) });
}

export async function getLessonPlans() { return apiRequest("/lesson-plans"); }

export async function approveLessonPlan(id) {
  return apiRequest(`/lesson-plans/${id}/approve`, { method: "PATCH" });
}

export async function submitDiagnosticAnswer(
  attemptId,
  questionId,
  answer,
  elapsedSeconds
) {
  return apiRequest(`/diagnostics/${attemptId}/answer`, {
    method: "POST",
    body: JSON.stringify({
      questionId,
      answer: String(answer),
      elapsedSeconds,
    }),
  });
}

// Teacher P0 workspace APIs
export async function getTeacherClasses() { return apiRequest('/teacher/classes'); }
export async function createTeacherClass(name, section = '') {
  return apiRequest('/teacher/classes', { method: 'POST', body: JSON.stringify({ name, section }) });
}
export async function importClassRoster(classId, rows) {
  return apiRequest(`/teacher/classes/${classId}/import`, { method: 'POST', body: JSON.stringify({ rows }) });
}
export async function getTeacherClassOverview(classId) { return apiRequest(`/teacher/classes/${classId}/overview`); }
export async function getQuestionReviewQueue() { return apiRequest('/teacher/questions/review-queue'); }
export async function reviewQuestion(id, decision, note = '') {
  return apiRequest(`/teacher/questions/${id}/review`, { method: 'PATCH', body: JSON.stringify({ decision, note }) });
}
export async function overrideMastery(studentId, competencyId, status, reason) {
  return apiRequest(`/teacher/mastery/${studentId}/${competencyId}/override`, { method: 'POST', body: JSON.stringify({ status, reason }) });
}
export async function getTeacherNotebooks() { return apiRequest('/teacher/lab/notebooks'); }
export async function reviewNotebook(id, feedback) {
  return apiRequest(`/teacher/lab/notebooks/${id}/review`, { method: 'PATCH', body: JSON.stringify({ feedback }) });
}
export async function createNotebook(hypothesis, conclusion = '') {
  return apiRequest('/lab/notebooks', { method: 'POST', body: JSON.stringify({ hypothesis, conclusion }) });
}
export async function getNotebooks() { return apiRequest('/lab/notebooks'); }
export async function updateNotebook(id, hypothesis, conclusion) {
  return apiRequest(`/lab/notebooks/${id}`, { method: 'PATCH', body: JSON.stringify({ hypothesis, conclusion }) });
}
export async function submitNotebook(id) { return apiRequest(`/lab/notebooks/${id}/submit`, { method: 'POST' }); }
