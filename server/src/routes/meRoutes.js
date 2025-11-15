import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { myDashboard, myVendorRequests } from '../controllers/meController.js';
import requireRole, { Roles } from '../middleware/requireRole.js';

const r = Router();
r.use(auth);

r.get('/dashboard', myDashboard);
r.get('/vendor/requests', requireRole(Roles.VENDOR), myVendorRequests);

export default r;
