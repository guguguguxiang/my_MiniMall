const addressService = require('../services/addressService');

async function addAddress(req, res) {
  const userId = req.user.id;
  const { name, phone, province, city, district, detail, is_default } = req.body;

  if (!name || !phone || !province || !city || !district || !detail) {
    return res.status(400).json({ code: 1, message: '地址信息不完整' });
  }

  const data = await addressService.addAddress(userId, {
    name,
    phone,
    province,
    city,
    district,
    detail,
    is_default,
  });

  return res.json({
    code: 0,
    message: 'success',
    data,
  });
}

async function getAddresses(req, res) {
  const userId = req.user.id;
  const list = await addressService.getAddresses(userId);

  return res.json({
    code: 0,
    message: 'success',
    data: {
      list,
    },
  });
}

module.exports = {
  addAddress,
  getAddresses,
};
