const cartService = require('../services/cartService');

async function addToCart(req, res) {
  const userId = req.user.id;
  const { product_id, quantity } = req.body;

  if (!Number.isInteger(product_id) || !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ code: 1, message: 'product_id 和 quantity 必须为正整数' });
  }

  const result = await cartService.addToCart(userId, product_id, quantity);
  if (result.error) {
    return res.status(result.error.statusCode).json({ code: 1, message: result.error.message });
  }

  return res.json({
    code: 0,
    message: 'success',
    data: result,
  });
}

async function getCart(req, res) {
  const userId = req.user.id;
  const data = await cartService.getCart(userId);

  return res.json({
    code: 0,
    message: 'success',
    data,
  });
}

async function updateCart(req, res) {
  const userId = req.user.id;
  const cartId = Number(req.params.id);
  const { quantity } = req.body;

  if (!Number.isInteger(cartId) || cartId <= 0) {
    return res.status(400).json({ code: 1, message: '购物车 id 非法' });
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ code: 1, message: 'quantity 必须为正整数' });
  }

  const result = await cartService.updateCart(userId, cartId, quantity);
  if (result.error) {
    return res.status(result.error.statusCode).json({ code: 1, message: result.error.message });
  }

  return res.json({
    code: 0,
    message: 'success',
    data: result,
  });
}

async function deleteCart(req, res) {
  const userId = req.user.id;
  const cartId = Number(req.params.id);

  if (!Number.isInteger(cartId) || cartId <= 0) {
    return res.status(400).json({ code: 1, message: '购物车 id 非法' });
  }

  const result = await cartService.deleteCart(userId, cartId);
  if (result.error) {
    return res.status(result.error.statusCode).json({ code: 1, message: result.error.message });
  }

  return res.json({
    code: 0,
    message: 'success',
    data: result,
  });
}

module.exports = {
  addToCart,
  getCart,
  updateCart,
  deleteCart,
};
