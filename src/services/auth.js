import api from './api';

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export const register = (payload) => api.post('/auth/register', payload);
export const login = (payload) => api.post('/auth/login', payload);
export const enrollFace = (userId, imageFile) => {
  const form = new FormData();
  form.append('userId', userId);
  form.append('image', imageFile);
  return api.post('/face/enroll', form, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: api.defaults.headers.common.Authorization || '',
    },
  });
};
export const recognizeFace = (imageFile) => {
  const form = new FormData();
  form.append('image', imageFile);
  return api.post('/face/recognize', form, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: api.defaults.headers.common.Authorization || '',
    },
  });
};

export const markAttendance = (userId, type = 'checkIn') => {
  return api.post('/attendance/mark', { userId, type });
};

export const getDashboardSummary = () => {
  return api.get('/attendance/summary');
};

export const getUserHistory = (params = {}) => {
  return api.get('/attendance/history', { params });
};

export const getAdminRecords = (params = {}) => {
  return api.get('/attendance/admin/records', { params });
};

export const getAdminReports = (params = {}) => {
  return api.get('/attendance/admin/reports', { params });
};

export const exportAttendanceCsv = (params = {}) => {
  return api.get('/attendance/admin/export', { params, responseType: 'blob' });
};
