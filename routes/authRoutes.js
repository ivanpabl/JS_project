const express = require('express');
const { body } = require('express-validator');
const { register, login } = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Имя обязательно'),
    body('email').isEmail().withMessage('Укажите корректный email'),
    body('password').isLength({ min: 6 }).withMessage('Пароль должен быть не менее 6 символов'),
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Укажите корректный email'),
    body('password').notEmpty().withMessage('Пароль обязателен'),
  ],
  login
);

module.exports = router;
