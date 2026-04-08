const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { createOrder, getOrders, getOrderDetail, cancelOrder } = require('../controllers/orderController');

const router = express.Router();

router.use(authMiddleware);

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/:id', getOrderDetail);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
