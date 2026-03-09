const express = require('express');
const router = express.Router();
const {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getStats,
} = require('../controllers/invoiceController');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, getStats);
router.route('/').get(protect, getInvoices).post(protect, createInvoice);
router.route('/:id').get(protect, getInvoice).put(protect, updateInvoice).delete(protect, deleteInvoice);

module.exports = router;
