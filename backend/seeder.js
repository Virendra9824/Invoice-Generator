const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

mongoose.connect(process.env.MONGO_URI);

const User = require('./models/User');
const Customer = require('./models/Customer');
const Product = require('./models/Product');

const seed = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Customer.deleteMany({});
    await Product.deleteMany({});

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@demo.com',
      password: 'admin123',
      role: 'admin',
      companyName: 'InvoiceGen Corp',
      companyEmail: 'admin@invoicegen.com',
      companyPhone: '+1 555 100 0000',
      companyAddress: '123 Tech Avenue, San Francisco, CA 94105',
    });

    // Create regular user
    const regularUser = await User.create({
      name: 'John Doe',
      email: 'user@demo.com',
      password: 'user123',
      role: 'user',
      companyName: 'Doe Consulting',
      companyEmail: 'john@doeconsulting.com',
      companyPhone: '+1 555 200 0000',
      companyAddress: '456 Business Blvd, Austin, TX 78701',
    });

    // Create customers
    const customers = await Customer.insertMany([
      {
        name: 'Alice Johnson',
        email: 'alice@techcorp.com',
        phone: '+1 555 301 0001',
        company: 'TechCorp Inc.',
        taxId: 'TC-001234',
        address: { street: '789 Oak St', city: 'New York', state: 'NY', zipCode: '10001', country: 'USA' },
        createdBy: regularUser._id,
      },
      {
        name: 'Bob Smith',
        email: 'bob@design.io',
        phone: '+1 555 302 0002',
        company: 'Design Studio',
        taxId: 'DS-005678',
        address: { street: '321 Pine Ave', city: 'Los Angeles', state: 'CA', zipCode: '90001', country: 'USA' },
        createdBy: regularUser._id,
      },
      {
        name: 'Carol White',
        email: 'carol@startup.co',
        phone: '+1 555 303 0003',
        company: 'StartupCo',
        address: { street: '654 Maple Dr', city: 'Chicago', state: 'IL', zipCode: '60601', country: 'USA' },
        createdBy: admin._id,
      },
    ]);

    // Create products
    await Product.insertMany([
      {
        name: 'Web Development',
        description: 'Full-stack web development services',
        price: 150,
        unit: 'hrs',
        taxRate: 10,
        sku: 'WD-001',
        category: 'Development',
        createdBy: admin._id,
      },
      {
        name: 'UI/UX Design',
        description: 'User interface and experience design',
        price: 120,
        unit: 'hrs',
        taxRate: 10,
        sku: 'UX-001',
        category: 'Design',
        createdBy: admin._id,
      },
      {
        name: 'SEO Package',
        description: 'Search engine optimization services',
        price: 500,
        unit: 'months',
        taxRate: 5,
        sku: 'SEO-001',
        category: 'Marketing',
        createdBy: admin._id,
      },
      {
        name: 'Cloud Hosting',
        description: 'Premium cloud hosting solution',
        price: 99,
        unit: 'months',
        taxRate: 8,
        sku: 'CH-001',
        category: 'Infrastructure',
        createdBy: admin._id,
      },
      {
        name: 'Consultation',
        description: 'Technical consultation session',
        price: 200,
        unit: 'hrs',
        taxRate: 0,
        sku: 'CON-001',
        category: 'Consulting',
        createdBy: regularUser._id,
      },
    ]);

    console.log('✅ Database seeded successfully!');
    console.log('📧 Admin: admin@demo.com / admin123');
    console.log('📧 User: user@demo.com / user123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seed();
