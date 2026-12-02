async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { "Content-Type": "application/json", ...(options.headers || {}) };

  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers,
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    if (typeof data?.code === "string") error.code = data.code;
    throw error;
  }

  return data;
}

export const api = {
  // Public
  getPortfolio: () => request("/api/portfolio"),
  sendContactMessage: (payload) =>
    request("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getCvDownloadUrl: () => "/api/cv/download",

  // Auth
  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () =>
    request("/api/auth/logout", {
      method: "POST",
    }),
  getSession: () => request("/api/auth/me"),

  // Admin dashboard & uploads
  getDashboard: () => request("/api/admin/dashboard"),
  updateProfile: (payload) =>
    request("/api/admin/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  uploadImage: (file, folder = "general") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    return request("/api/admin/upload/image", {
      method: "POST",
      body: formData,
    });
  },
  uploadCv: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/api/admin/cv", {
      method: "POST",
      body: formData,
    });
  },
  deleteCv: () =>
    request("/api/admin/cv", {
      method: "DELETE",
    }),

  // Projects
  getProjects: () => request("/api/admin/projects"),
  createProject: (payload) =>
    request("/api/admin/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProject: (id, payload) =>
    request(`/api/admin/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteProject: (id) =>
    request(`/api/admin/projects/${id}`, {
      method: "DELETE",
    }),

  // Skills
  getSkills: () => request("/api/admin/skills"),
  createSkill: (payload) =>
    request("/api/admin/skills", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateSkill: (id, payload) =>
    request(`/api/admin/skills/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteSkill: (id) =>
    request(`/api/admin/skills/${id}`, {
      method: "DELETE",
    }),

  // Experiences
  getExperiences: () => request("/api/admin/experiences"),
  createExperience: (payload) =>
    request("/api/admin/experiences", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateExperience: (id, payload) =>
    request(`/api/admin/experiences/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteExperience: (id) =>
    request(`/api/admin/experiences/${id}`, {
      method: "DELETE",
    }),

  // Certificates
  getCertificates: () => request("/api/admin/certificates"),
  createCertificate: (payload) =>
    request("/api/admin/certificates", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateCertificate: (id, payload) =>
    request(`/api/admin/certificates/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteCertificate: (id) =>
    request(`/api/admin/certificates/${id}`, {
      method: "DELETE",
    }),

  // Contact Messages
  getMessages: () => request("/api/admin/messages"),
  markMessageRead: (id, isRead = true) =>
    request(`/api/admin/messages/${id}/read`, {
      method: "PATCH",
      body: JSON.stringify({ is_read: isRead }),
    }),
  deleteMessage: (id) =>
    request(`/api/admin/messages/${id}`, {
      method: "DELETE",
    }),
};
