import { Router } from 'express';
import { filesController } from './files.controller.js';

const router = Router();

router.get('/files/:id', filesController.serveFile);

export { router as filesRouter };
