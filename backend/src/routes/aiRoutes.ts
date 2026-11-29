import { Router } from 'express';
import {
  generateDraft,
  improveWriting,
  correctGrammarHandler,
  summarizeDocument,
  suggestFields
} from '../controllers/aiController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/generate', generateDraft);
router.post('/improve', improveWriting);
router.post('/correct-grammar', correctGrammarHandler);
router.post('/summarize', summarizeDocument);
router.post('/suggest-fields', suggestFields);

export default router;
