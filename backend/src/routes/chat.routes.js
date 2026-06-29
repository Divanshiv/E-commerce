import { Router } from 'express';
import { sendMessage, getHistory, clearHistory } from '../controllers/chat.controller.js';

const router = Router();

router.post('/', sendMessage);
router.get('/history', getHistory);
router.delete('/history', clearHistory);

export default router;
