import { get } from './http.js';
export const list = ()=> get('/events');
export const search = (q)=> get('/events/search', q);
export const byId = (id)=> get(`/events/${id}`);
