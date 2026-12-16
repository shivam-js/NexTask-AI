import { Router } from 'express';
import {
  handleBreakdownTask,
  handleGenerateDescription,
  handleGetSuggestions,
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  breakdownTaskSchema,
  generateDescriptionSchema,
} from '../validators/aiValidator.js';

const router = Router();

router.use(protect);

router.post('/generate-description', validate(generateDescriptionSchema), handleGenerateDescription);
router.post('/breakdown', validate(breakdownTaskSchema), handleBreakdownTask);
router.get('/suggestions', handleGetSuggestions);

export default router;
