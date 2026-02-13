import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (email, password) => api.post('/auth/login', { email, password });
export const verifyToken = () => api.get('/auth/verify');
export const logout = () => api.post('/auth/logout');

// Students
export const getStudents = (params) => api.get('/students', { params });
export const addStudent = (data) => api.post('/students', data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// Attendance
export const getAttendanceByMonth = (month) => api.get(`/attendance/${month}`);
export const saveAttendance = (data) => api.post('/attendance', data);
export const getAttendanceSummary = (studentId, month) => api.get(`/attendance/summary/${studentId}/${month}`);
export const getAttendanceOverall = (month) => api.get(`/attendance/overall/${month}`);

// Fees
export const getFeesByMonth = (month) => api.get(`/fees/${month}`);
export const saveFees = (data) => api.post('/fees', data);
export const updateFee = (id, data) => api.put(`/fees/${id}`, data);
export const getFeeSummary = (month) => api.get(`/fees/summary/${month}`);

// Parents (admin-side mapping)
export const getParentForStudent = (studentId) => api.get(`/parents/student/${studentId}`);
export const createOrUpdateParentForStudent = (studentId, data) =>
  api.post(`/parents/student/${studentId}`, data);

// Parent Authentication
export const parentLogin = (email, password) => {
  const parentApi = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
  });
  return parentApi.post('/parent/auth/login', { email, password });
};

export const parentVerifyToken = () => {
  const parentApi = axios.create({
    baseURL: API_URL,
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('parentToken')}`
    },
  });
  return parentApi.get('/parent/auth/verify');
};

// Parent data access
export const getParentAttendance = (studentId, month) => {
  const parentApi = axios.create({
    baseURL: API_URL,
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('parentToken')}`
    },
  });
  return parentApi.get(`/parent/attendance/summary/${studentId}/${month}`);
};

export const getParentFees = (studentId, month) => {
  const parentApi = axios.create({
    baseURL: API_URL,
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('parentToken')}`
    },
  });
  return parentApi.get(`/parent/fees/summary/${studentId}/${month}`);
};

export default api;
