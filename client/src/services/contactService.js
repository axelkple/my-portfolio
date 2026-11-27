import api from './api';

export const createContact = async (payload) => (await api.post('/contacts', payload)).data;
export const getContacts = async () => (await api.get('/contacts')).data;
export const getContactById = async (id) => (await api.get(`/contacts/${id}`)).data;
export const updateContact = async (id, payload) => (await api.put(`/contacts/${id}`, payload)).data;
export const deleteContact = async (id) => (await api.delete(`/contacts/${id}`)).data;
export const deleteAllContacts = async () => (await api.delete('/contacts')).data;