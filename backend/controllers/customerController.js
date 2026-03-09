const asyncHandler = require('express-async-handler');
const Customer = require('../models/Customer');

// @desc    Get all customers
// @route   GET /api/customers
const getCustomers = asyncHandler(async (req, res) => {
  const filter = { isActive: true };

  if (req.user.role !== 'admin') {
    filter.createdBy = req.user._id;
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;
  const skip = (page - 1) * limit;

  const search = req.query.search;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Customer.countDocuments(filter);
  const customers = await Customer.find(filter)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    success: true,
    count: customers.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: customers,
  });
});

// @desc    Get single customer
// @route   GET /api/customers/:id
const getCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id).populate('createdBy', 'name email');

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  if (req.user.role !== 'admin' && customer.createdBy._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to access this customer');
  }

  res.json({ success: true, data: customer });
});

// @desc    Create customer
// @route   POST /api/customers
const createCustomer = asyncHandler(async (req, res) => {
  const { name, email, phone, address, company, taxId } = req.body;

  const customer = await Customer.create({
    name,
    email,
    phone,
    address,
    company,
    taxId,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: customer });
});

// @desc    Update customer
// @route   PUT /api/customers/:id
const updateCustomer = asyncHandler(async (req, res) => {
  let customer = await Customer.findById(req.params.id);

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  if (req.user.role !== 'admin' && customer.createdBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this customer');
  }

  customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, data: customer });
});

// @desc    Delete customer
// @route   DELETE /api/customers/:id
const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  if (req.user.role !== 'admin' && customer.createdBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this customer');
  }

  customer.isActive = false;
  await customer.save();

  res.json({ success: true, message: 'Customer deleted successfully' });
});

module.exports = { getCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer };
