import { get, post, patch } from './http.js';
export const bazaars = (openOnly=true,page=1)=> get('/vendor/bazaars',{openOnly,page});
export const myEvents = ()=> get('/vendor/me/events');

export const createBazaarReq = (b)=> post('/vendor-requests/bazaar', b);
export const createPlatformReq = (b)=> post('/vendor-requests/platform', b);
export const respondSuggestion = (id, action)=> patch(`/vendor-requests/${id}/respond-suggestion`, { action });
export const occupancy = (from,to)=> get('/vendor-requests/platform/occupancy', { from, to });
export const allQueueShared = ()=> get('/vendor-requests/all');
