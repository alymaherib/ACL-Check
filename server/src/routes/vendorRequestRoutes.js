import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import requireRole, { Roles } from '../middleware/requireRole.js';
import {
  createBazaarRequest, createPlatformRequest, decideVendorRequest,
  platformOccupancy, respondToSuggestion, listAllVendorRequests,
} from '../controllers/vendorRequestController.js';

const r = Router();
r.use(auth);

r.post('/bazaar', requireRole(Roles.VENDOR), createBazaarRequest);
r.post('/platform', requireRole(Roles.VENDOR), createPlatformRequest);
r.patch('/:id/respond-suggestion', requireRole(Roles.VENDOR), respondToSuggestion);

r.get('/platform/occupancy', platformOccupancy);

// shared queue
r.get('/all', requireRole(Roles.ADMIN, Roles.EVENT_OFFICE), listAllVendorRequests);
r.post('/:id/decision', requireRole(Roles.ADMIN, Roles.EVENT_OFFICE), decideVendorRequest);

export default r;
