const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { addToCart, getCart, updateCart, deleteCart } = require('../controllers/cartController');

const router = express.Router();

router.use(authMiddleware);

router.post('/', addToCart);
router.get('/', getCart);
router.put('/:id', updateCart);
router.delete('/:id', deleteCart);

module.exports = router;
