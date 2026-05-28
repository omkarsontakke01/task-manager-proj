const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const commentController = require('../controllers/commentController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { taskValidation } = require('../validators');

router.use(auth);

router.get('/', taskController.getAll);
router.post('/', taskValidation, validate, taskController.create);
router.get('/:id', taskController.getById);
router.put('/:id', taskController.update);
router.delete('/:id', taskController.delete);
router.post('/:id/ai-summary', taskController.generateAiSummary);

// Comments
router.get('/:id/comments', commentController.getByTask);
router.post('/:id/comments', commentController.create);

module.exports = router;
