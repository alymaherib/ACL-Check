import { get } from './http.js';
export const dashboard = ()=> get('/me/dashboard');
export const vendorMyReqs = ()=> get('/me/vendor/requests');
