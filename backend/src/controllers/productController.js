const productService = require('../services/productService');

async function getProducts(req, res) {
  const page = Number(req.query.page) > 0 ? Number(req.query.page) : 1;
  const pageSize = Number(req.query.pageSize) > 0 ? Number(req.query.pageSize) : 10;
  const category = req.query.category ? String(req.query.category) : '';

  const data = await productService.getProducts({ page, pageSize, category });

  return res.json({
    code: 0,
    message: 'success',
    data,
  });
}

async function getProductById(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ code: 1, message: '商品 id 非法' });
  }

  const product = await productService.getProductById(id);

  if (!product) {
    return res.status(404).json({ code: 1, message: '商品不存在' });
  }

  return res.json({
    code: 0,
    message: 'success',
    data: product,
  });
}

module.exports = {
  getProducts,
  getProductById,
};
