import { del, get, post } from '../http.js';
export const users = ()=> get('/admin/users');
export const createUser = (b)=> post('/admin/users', b);
export const block = (id)=> post(`/admin/users/${id}/block`);
export const verify = (id)=> post(`/admin/users/${id}/verify`);
export const resend = (id)=> post(`/admin/users/${id}/resend`);
export const changeRole = (id, role)=> post(`/admin/users/${id}/role`, { role });
export const deleteUser = (id)=> del(`/admin/users/${id}`);

export const adminEvents = ()=> get('/events'); // same list; admin has force delete
export const forceDeleteEvent = (id)=> del(`/admin/events/${id}`);

export const registrations = (email)=> get('/admin/registrations', email?{email}:{});
export const deleteRegistration = (id)=> del(`/admin/registrations/${id}`);

export const vendorQueue = ()=> get('/vendor-requests/all');
export const vendorDecision = (id, body)=> post(`/vendor-requests/${id}/decision`, body);
