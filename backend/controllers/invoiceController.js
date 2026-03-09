const asyncHandler = require('express-async-handler');
const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');

const getInvoices = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role !== 'admin') {
    filter.user = req.user._id;
  }

  const { status, search, startDate, endDate } = req.query;

  if (status) filter.status = status;

  if (startDate || endDate) {
    filter.issueDate = {};
    if (startDate) filter.issueDate.$gte = new Date(startDate);
    if (endDate) filter.issueDate.$lte = new Date(endDate);
  }

  if (search) {
    filter.$or = [
      { invoiceNumber: { $regex: search, $options: 'i' } },
      { 'customerDetails.name': { $regex: search, $options: 'i' } },
    ];
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Invoice.countDocuments(filter);
  const invoices = await Invoice.find(filter)
    .populate('user', 'name email')
    .populate('customer', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    success: true,
    count: invoices.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: invoices,
  });
});

const getInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('user', 'name email companyName companyAddress companyPhone companyEmail')
    .populate('customer', 'name email phone address company taxId');

  if (!invoice) {
    res.status(404);
    throw new Error('Invoice not found');
  }

  if (req.user.role !== 'admin' && invoice.user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view this invoice');
  }

  res.json({ success: true, data: invoice });
});

const createInvoice = asyncHandler(async (req, res) => {
  const {
    customerId,
    customerDetails,
    items,
    discount,
    discountType,
    notes,
    terms,
    dueDate,
    status,
    useBranding,
    currency,
    paymentMethod,
  } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('Invoice must have at least one item');
  }

  // Check for duplicate items
  const productIds = items.filter((i) => i.product).map((i) => i.product);
  const uniqueProductIds = [...new Set(productIds)];
  if (productIds.length !== uniqueProductIds.length) {
    res.status(400);
    throw new Error('Duplicate products are not allowed in an invoice');
  }

  // Calculate totals
  let subtotal = 0;
  let taxAmount = 0;

  const processedItems = items.map((item) => {
    const itemTotal = item.quantity * item.price;
    const itemTax = (itemTotal * (item.taxRate || 0)) / 100;
    subtotal += itemTotal;
    taxAmount += itemTax;
    return { ...item, total: itemTotal };
  });

  let discountAmount = 0;
  if (discount) {
    if (discountType === 'percent') {
      discountAmount = (subtotal * discount) / 100;
    } else {
      discountAmount = discount;
    }
  }

  const total = subtotal + taxAmount - discountAmount;

  let customer = null;
  let finalCustomerDetails = customerDetails;

  if (customerId) {
    customer = await Customer.findById(customerId);
    if (customer) {
      finalCustomerDetails = {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: `${customer.address.street}, ${customer.address.city}, ${customer.address.state} ${customer.address.zipCode}, ${customer.address.country}`,
        company: customer.company,
        taxId: customer.taxId,
      };
    }
  }

  const invoice = await Invoice.create({
    user: req.user._id,
    customer: customerId || null,
    customerDetails: finalCustomerDetails,
    items: processedItems,
    subtotal,
    taxAmount,
    discount: discountAmount,
    discountType,
    total,
    notes,
    terms,
    dueDate,
    status: status || 'draft',
    useBranding,
    currency: currency || 'USD',
    paymentMethod,
  });

  await invoice.populate('user', 'name email companyName companyAddress companyPhone companyEmail');

  res.status(201).json({ success: true, data: invoice });
});

const updateInvoice = asyncHandler(async (req, res) => {
  let invoice = await Invoice.findById(req.params.id);

  if (!invoice) {
    res.status(404);
    throw new Error('Invoice not found');
  }

  if (req.user.role !== 'admin' && invoice.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this invoice');
  }

  if (req.body.items) {
    let subtotal = 0;
    let taxAmount = 0;

    req.body.items = req.body.items.map((item) => {
      const itemTotal = item.quantity * item.price;
      const itemTax = (itemTotal * (item.taxRate || 0)) / 100;
      subtotal += itemTotal;
      taxAmount += itemTax;
      return { ...item, total: itemTotal };
    });

    req.body.subtotal = subtotal;
    req.body.taxAmount = taxAmount;

    let discountAmount = 0;
    const discount = req.body.discount || invoice.discount;
    const discountType = req.body.discountType || invoice.discountType;

    if (discount) {
      if (discountType === 'percent') {
        discountAmount = (subtotal * discount) / 100;
      } else {
        discountAmount = discount;
      }
    }

    req.body.total = subtotal + taxAmount - discountAmount;
  }

  invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('user', 'name email companyName companyAddress companyPhone companyEmail');

  res.json({ success: true, data: invoice });
});

const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);

  if (!invoice) {
    res.status(404);
    throw new Error('Invoice not found');
  }

  if (req.user.role !== 'admin' && invoice.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this invoice');
  }

  await Invoice.findByIdAndDelete(req.params.id);

  res.json({ success: true, message: 'Invoice deleted successfully' });
});

const getStats = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role !== 'admin') {
    filter.user = req.user._id;
  }

  const totalInvoices = await Invoice.countDocuments(filter);
  const paidInvoices = await Invoice.countDocuments({ ...filter, status: 'paid' });
  const pendingInvoices = await Invoice.countDocuments({ ...filter, status: 'sent' });
  const overdueInvoices = await Invoice.countDocuments({ ...filter, status: 'overdue' });

  const revenueResult = await Invoice.aggregate([
    { $match: { ...filter, status: 'paid' } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);

  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

  const pendingRevenueResult = await Invoice.aggregate([
    { $match: { ...filter, status: { $in: ['sent', 'overdue'] } } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);

  const pendingRevenue = pendingRevenueResult.length > 0 ? pendingRevenueResult[0].total : 0;

  res.json({
    success: true,
    data: {
      totalInvoices,
      paidInvoices,
      pendingInvoices,
      overdueInvoices,
      totalRevenue,
      pendingRevenue,
    },
  });
});

module.exports = { getInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice, getStats };
