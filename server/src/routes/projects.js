const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { projectValidation } = require('../validators');

router.use(auth);

router.get('/', projectController.getAll);
router.post('/', projectValidation, validate, projectController.create);
router.get('/:id', projectController.getById);
router.put('/:id', projectController.update);
router.delete('/:id', projectController.delete);

module.exports = router;
