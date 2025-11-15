import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import requireRole, { Roles } from '../middleware/requireRole.js';
import { createSession, updateSession, deleteSession, listSessions } from '../controllers/gymController.js';

const r = Router();
r.use(auth);

r.get('/', listSessions);
r.post('/', requireRole(Roles.EVENT_OFFICE, Roles.ADMIN), createSession);
r.put('/:id', requireRole(Roles.EVENT_OFFICE, Roles.ADMIN), updateSession);
r.delete('/:id', requireRole(Roles.EVENT_OFFICE, Roles.ADMIN), deleteSession);

export default r;
