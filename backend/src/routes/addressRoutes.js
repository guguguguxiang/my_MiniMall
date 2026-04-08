const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { addAddress, getAddresses } = require('../controllers/addressController');

const router = express.Router();

router.use(authMiddleware);

router.post('/', addAddress);
router.get('/', getAddresses);

module.exports = router;
