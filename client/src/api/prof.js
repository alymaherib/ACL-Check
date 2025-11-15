import { get, post, patch, del } from './http.js';
export const createWR = (b)=> post('/prof/workshops', b);
export const myWR = ()=> get('/prof/workshops');
export const editWR = (id,b)=> patch(`/prof/workshops/${id}`, b);
export const deleteAccepted = (id)=> del(`/prof/workshops/${id}/accepted`);
