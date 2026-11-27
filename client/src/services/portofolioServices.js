// services/portofolioServices.js
import api from './api';

export const getEducations = async () => (await api.get('/educations')).data;
export const createEducation = async (payload) => (await api.post('/educations', payload)).data;
export const updateEducation = async (id, payload) => (await api.put(`/educations/${id}`, payload)).data;
export const deleteEducation = async (id) => (await api.delete(`/educations/${id}`)).data;