const orderService = require('../services/orderService');

const ALLOWED_ORDER_STATUS = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];

async function createOrder(req, res, next) {
  try {
    const userId = req.user.id;
    const { address_id, cart_item_ids } = req.body;

    if (!Number.isInteger(address_id) || address_id <= 0) {
      return res.status(400).json({ code: 1, message: 'address_id 必须为正整数' });
    }

    if (!Array.isArray(cart_item_ids) || cart_item_ids.length === 0) {
      return res.status(400).json({ code: 1, message: 'cart_item_ids 必须为非空数组' });
    }

    const isValidCartIds = cart_item_ids.every((id) => Number.isInteger(id) && id > 0);
    if (!isValidCartIds) {
      return res.status(400).json({ code: 1, message: 'cart_item_ids 中每个值都必须为正整数' });
    }

    const data = await orderService.createOrder(userId, address_id, cart_item_ids);

    return res.json({
      code: 0,
      message: 'success',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

async function getOrders(req, res, next) {
  try {
    const userId = req.user.id;
    const status = req.query.status ? String(req.query.status) : '';

    if (status && !ALLOWED_ORDER_STATUS.includes(status)) {
      return res.status(400).json({ code: 1, message: 'status 参数非法' });
    }

    const data = await orderService.getOrders(userId, status);

    return res.json({
      code: 0,
      message: 'success',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

async function getOrderDetail(req, res, next) {
  try {
    const userId = req.user.id;
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ code: 1, message: '订单 id 非法' });
    }

    const data = await orderService.getOrderDetail(userId, orderId);

    return res.json({
      code: 0,
      message: 'success',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const userId = req.user.id;
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ code: 1, message: '订单 id 非法' });
    }

    const data = await orderService.cancelOrder(userId, orderId);

    return res.json({
      code: 0,
      message: 'success',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createOrder,
  getOrders,
  getOrderDetail,
  cancelOrder,
};
