const express = require('express');
const { body } = require('express-validator');
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', getTasks);
router.get('/:id', getTask);
router.post(
  '/',
  [body('title').trim().notEmpty().withMessage('Название задачи не может быть пустым')],
  createTask
);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
