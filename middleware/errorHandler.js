const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: 'Ошибка валидации', errors: messages });
  }

  if (err.code === 11000) {
    return res.status(400).json({ message: 'Дубликат. Такой email уже существует.' });
  }

  res.status(err.statusCode || 500).json({
    message: err.message || 'Внутренняя ошибка сервера',
  });
};

module.exports = errorHandler;
