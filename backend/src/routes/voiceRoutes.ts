import { Router } from 'express';
import { transcribe } from '../controllers/voiceController';
import { optionalAuthenticateToken } from '../middleware/auth';

const router = Router();

router.use(optionalAuthenticateToken);

router.post('/transcribe', transcribe);

export default router;
