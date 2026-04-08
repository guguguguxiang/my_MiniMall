function errorMiddleware(err, req, res, next) {
  console.error(err);

  return res.status(err.statusCode || 500).json({
    code: 1,
    message: err.message || '服务器内部错误',
  });
}

module.exports = errorMiddleware;
