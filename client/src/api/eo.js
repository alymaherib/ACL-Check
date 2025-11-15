import { get, post, put, del } from './http.js';
export const createEvent = (b)=> post('/eo/events', b);
export const editEvent = (id,b)=> put(`/eo/events/${id}`, b);
export const deleteEvent = (id)=> del(`/eo/events/${id}`);
export const workshopQueue = ()=> get('/eo/workshops/queue');
export const workshopDecision = (id,body)=> post(`/eo/workshops/${id}/decision`, body);
