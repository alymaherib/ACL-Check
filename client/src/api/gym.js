import { get, post, put, del } from './http.js';
export const list = (q)=> get('/gym', q);
export const create = (b)=> post('/gym', b);
export const update = (id,b)=> put(`/gym/${id}`, b);
export const remove = (id)=> del(`/gym/${id}`);
