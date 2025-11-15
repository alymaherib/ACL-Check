import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import requireRole, { Roles } from '../middleware/requireRole.js';
import {
  createEvent, editEvent, deleteEventEO, decideWorkshop, listWorkshopQueue
} from '../controllers/eventOfficeController.js';

const r = Router();
r.use(auth, requireRole(Roles.EVENT_OFFICE));

r.post('/events', createEvent);
r.put('/events/:id', editEvent);
r.delete('/events/:id', deleteEventEO);

// workshop queue
r.get('/workshops/queue', listWorkshopQueue);
r.post('/workshops/:id/decision', decideWorkshop);

export default r;
