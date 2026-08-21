import axios, { AxiosError } from 'axios';

const API_BASE = '/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000, // 60s for AI operations
});

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ats_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ats_token');
      localStorage.removeItem('ats_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return (err.response?.data as any)?.message || err.message || 'An error occurred';
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred';
}

// Auth
export const authApi = {
  register: async (data: { email: string; password: string; firstName: string; lastName: string }) => {
    try {
      const res = await api.post('/auth/register', data);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  login: async (data: { email: string; password: string }) => {
    try {
      const res = await api.post('/auth/login', data);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  getMe: async () => {
    try {
      const res = await api.get('/auth/me');
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
};

// Resumes
export const resumeApi = {
  create: async (data: { title: string; targetJob?: string; template?: string }) => {
    try {
      const res = await api.post('/resumes', data);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  list: async (params?: { search?: string; sortBy?: string; order?: string }) => {
    try {
      const res = await api.get('/resumes', { params });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  get: async (id: string) => {
    try {
      const res = await api.get(`/resumes/${id}`);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  update: async (id: string, data: any) => {
    try {
      const res = await api.put(`/resumes/${id}`, data);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  delete: async (id: string) => {
    try {
      const res = await api.delete(`/resumes/${id}`);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  duplicate: async (id: string) => {
    try {
      const res = await api.post(`/resumes/${id}/duplicate`);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  getVersions: async (id: string) => {
    try {
      const res = await api.get(`/resumes/${id}/versions`);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  createVersion: async (id: string, label?: string) => {
    try {
      const res = await api.post(`/resumes/${id}/versions`, { label });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  restoreVersion: async (resumeId: string, versionId: string) => {
    try {
      const res = await api.post(`/resumes/${resumeId}/versions/${versionId}/restore`);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
};

// AI
export const aiApi = {
  parseResume: async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/ai/parse-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 90000,
      });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  analyzeJD: async (data: { text?: string; file?: File }) => {
    try {
      if (data.file) {
        const formData = new FormData();
        formData.append('file', data.file);
        const res = await api.post('/ai/analyze-jd', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 60000,
        });
        return res.data;
      } else {
        const res = await api.post('/ai/analyze-jd', { text: data.text }, { timeout: 60000 });
        return res.data;
      }
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  analyzeAts: async (resumeId: string, jobDescriptionId: string) => {
    try {
      const res = await api.post('/ai/analyze-ats', { resumeId, jobDescriptionId }, { timeout: 90000 });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  tailorResume: async (resumeId: string, jobDescriptionId: string) => {
    try {
      const res = await api.post('/ai/tailor-resume', { resumeId, jobDescriptionId }, { timeout: 120000 });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  generateSummary: async (resumeId: string, action: string, targetJob?: string) => {
    try {
      const res = await api.post('/ai/generate-summary', { resumeId, action, targetJob }, { timeout: 60000 });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  improveBullet: async (bullet: string, action: string, context?: any) => {
    try {
      const res = await api.post('/ai/improve-bullet', { bullet, action, ...context }, { timeout: 30000 });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  prioritizeSkills: async (resumeId: string, jobDescriptionId: string) => {
    try {
      const res = await api.post('/ai/prioritize-skills', { resumeId, jobDescriptionId }, { timeout: 60000 });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  improveProject: async (project: any, targetJob?: string) => {
    try {
      const res = await api.post('/ai/improve-project', { project, targetJob }, { timeout: 30000 });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
};

// PDF
export const pdfApi = {
  getPreviewHtml: async (resumeId: string, options?: { fontSize?: number; lineSpacing?: number; margins?: number }) => {
    try {
      const res = await api.get(`/pdf/preview/${resumeId}`, { params: options });
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
  download: async (resumeId: string, filename: string, options?: any) => {
    try {
      const res = await api.get(`/pdf/download/${resumeId}`, {
        params: options,
        responseType: 'text',
      });
      // Create blob and download
      const blob = new Blob([res.data], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename.replace('.pdf', '.html'); 
      a.click();
      URL.revokeObjectURL(url);
      return res.data;
    } catch (err) { throw new Error(getErrorMessage(err)); }
  },
};
