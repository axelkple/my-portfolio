import api from './api';

const unwrapList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.educations)) return data.educations;
  if (Array.isArray(data?.data)) return data.data;
  return data;
};

export const createEducation = async (payload) => {
  const { data } = await api.post('/educations', payload);
  return data?.education ?? data?.data ?? data;
};

export const getEducations = async () => {
  const { data } = await api.get('/educations');
  return unwrapList(data);
};

export const getEducationById = async (id) => {
  const { data } = await api.get(`/educations/${id}`);
  return data?.education ?? data?.data ?? data;
};

export const updateEducation = async (id, payload) => {
  const { data } = await api.put(`/education/${id}`, payload);
  return data?.education ?? data?.data ?? data;
};

export const deleteEducation = async (id) => (await api.delete(`/educations/${id}`)).data;
export const deleteAllEducations = async () => (await api.delete('/educations')).data;