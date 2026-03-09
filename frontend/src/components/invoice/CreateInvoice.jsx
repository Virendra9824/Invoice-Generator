import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusIcon,
  TrashIcon,
  ArrowsUpDownIcon,
  CubeIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getCustomers } from '../../services/customerService';
import { getProducts } from '../../services/productService';
import { createInvoice } from '../../services/invoiceService';
import { formatCurrency } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'];

const SortableItem = ({ item, index, onUpdate, onRemove, products }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="grid grid-cols-12 gap-2 items-center p-3 bg-white border border-gray-200 rounded-xl"
    >
      <div className="col-span-1 flex items-center justify-center cursor-grab active:cursor-grabbing" {...attributes} {...listeners}>
        <ArrowsUpDownIcon className="w-4 h-4 text-gray-400" />
      </div>

      <div className="col-span-12 sm:col-span-4">
        <select
          value={item.product || ''}
          onChange={(e) => {
            const selected = products.find((p) => p._id === e.target.value);
            if (selected) {
              onUpdate(index, {
                product: selected._id,
                name: selected.name,
                description: selected.description,
                price: selected.price,
                taxRate: selected.taxRate,
                unit: selected.unit,
              });
            }
          }}
          className="w-full text-xs border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Select product...</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} - {formatCurrency(p.price)}
            </option>
          ))}
        </select>
        <input
          value={item.name}
          onChange={(e) => onUpdate(index, { name: e.target.value })}
          placeholder="Item name"
          className="w-full mt-1 text-xs border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="col-span-6 sm:col-span-2">
        <input
          type="number"
          value={item.quantity}
          onChange={(e) => onUpdate(index, { quantity: parseFloat(e.target.value) || 1 })}
          placeholder="Qty"
          min="1"
          step="0.1"
          className="w-full text-xs border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="col-span-6 sm:col-span-2">
        <input
          type="number"
          value={item.price}
          onChange={(e) => onUpdate(index, { price: parseFloat(e.target.value) || 0 })}
          placeholder="Price"
          min="0"
          step="0.01"
          className="w-full text-xs border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="col-span-6 sm:col-span-1">
        <input
          type="number"
          value={item.taxRate}
          onChange={(e) => onUpdate(index, { taxRate: parseFloat(e.target.value) || 0 })}
          placeholder="Tax%"
          min="0"
          max="100"
          step="0.1"
          className="w-full text-xs border border-gray-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="col-span-5 sm:col-span-1 text-right">
        <p className="text-xs font-bold text-gray-900">
          {formatCurrency(item.quantity * item.price)}
        </p>
        {item.taxRate > 0 && (
          <p className="text-xs text-gray-400">+{item.taxRate}% tax</p>
        )}
      </div>

      <div className="col-span-1 flex justify-end">
        <button
          onClick={() => onRemove(index)}
          className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const CreateInvoice = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    customerId: '',
    customerDetails: { name: '', email: '', phone: '', address: '', company: '', taxId: '' },
    items: [],
    discount: 0,
    discountType: 'fixed',
    notes: '',
    terms: 'Payment is due within 30 days. Late payments may incur additional charges.',
    dueDate: '',
    status: 'draft',
    useBranding: true,
    currency: 'USD',
    paymentMethod: '',
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, prodRes] = await Promise.all([getCustomers(), getProducts()]);
        setCustomers(custRes.data.data);
        setProducts(prodRes.data.data);
      } catch (error) {
        toast.error('Failed to load data');
      }
    };
    fetchData();
  }, []);

  const handleCustomerSelect = (customerId) => {
    const customer = customers.find((c) => c._id === customerId);
    if (customer) {
      setForm((prev) => ({
        ...prev,
        customerId,
        customerDetails: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone || '',
          address: `${customer.address?.street || ''}, ${customer.address?.city || ''}, ${customer.address?.state || ''} ${customer.address?.zipCode || ''}, ${customer.address?.country || ''}`.replace(/^,\s*|,\s*$/g, ''),
          company: customer.company || '',
          taxId: customer.taxId || '',
        },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        customerId: '',
        customerDetails: { name: '', email: '', phone: '', address: '', company: '', taxId: '' },
      }));
    }
  };

  const addItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: Date.now().toString(), product: '', name: '', description: '', quantity: 1, price: 0, taxRate: 0, unit: 'pcs' },
      ],
    }));
  };

  const updateItem = (index, changes) => {
    // Check for duplicates
    if (changes.product) {
      const alreadyExists = form.items.some((item, i) => i !== index && item.product === changes.product);
      if (alreadyExists) {
        toast.error('This product is already added to the invoice');
        return;
      }
    }
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, ...changes } : item)),
    }));
  };

  const removeItem = (index) => {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setForm((prev) => {
        const oldIndex = prev.items.findIndex((i) => i.id === active.id);
        const newIndex = prev.items.findIndex((i) => i.id === over.id);
        return { ...prev, items: arrayMove(prev.items, oldIndex, newIndex) };
      });
    }
  };

  // Calculations
  const subtotal = form.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const taxAmount = form.items.reduce((sum, item) => sum + (item.quantity * item.price * (item.taxRate || 0)) / 100, 0);
  const discountAmount = form.discountType === 'percent' ? (subtotal * form.discount) / 100 : parseFloat(form.discount) || 0;
  const total = subtotal + taxAmount - discountAmount;

  const handleSubmit = async (status = 'draft') => {
    if (form.items.length === 0) {
      toast.error('Add at least one item');
      return;
    }
    if (!form.customerDetails.name) {
      toast.error('Please select or enter a customer');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        status,
        items: form.items.map(({ id, ...item }) => item),
      };
      const { data } = await createInvoice(payload);
      toast.success('Invoice created successfully!');
      navigate(`/invoices/${data.data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Invoice</h1>
          <p className="text-gray-500 mt-1">Fill in the details to generate your invoice</p>
        </div>
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <button
                onClick={() => setStep(s)}
                className={`w-8 h-8 rounded-full text-sm font-semibold flex items-center justify-center transition-all ${
                  step >= s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-400'
                }`}
              >
                {s}
              </button>
              {s < 3 && <div className={`w-8 h-0.5 ${step > s ? 'bg-primary-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Customer */}
      {step === 1 && (
        <div className="card p-6 space-y-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <UserGroupIcon className="w-4 h-4 text-primary-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Customer Information</h2>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Existing Customer</label>
            <select
              value={form.customerId}
              onChange={(e) => handleCustomerSelect(e.target.value)}
              className="input"
            >
              <option value="">-- Select Customer --</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-400">or enter manually</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
              <input
                className="input"
                value={form.customerDetails.name}
                onChange={(e) => setForm((p) => ({ ...p, customerDetails: { ...p.customerDetails, name: e.target.value } }))}
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                className="input"
                type="email"
                value={form.customerDetails.email}
                onChange={(e) => setForm((p) => ({ ...p, customerDetails: { ...p.customerDetails, email: e.target.value } }))}
                placeholder="john@company.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                className="input"
                value={form.customerDetails.phone}
                onChange={(e) => setForm((p) => ({ ...p, customerDetails: { ...p.customerDetails, phone: e.target.value } }))}
                placeholder="+1 555 000 0000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
              <input
                className="input"
                value={form.customerDetails.company}
                onChange={(e) => setForm((p) => ({ ...p, customerDetails: { ...p.customerDetails, company: e.target.value } }))}
                placeholder="Company Inc."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID / GST</label>
              <input
                className="input"
                value={form.customerDetails.taxId}
                onChange={(e) => setForm((p) => ({ ...p, customerDetails: { ...p.customerDetails, taxId: e.target.value } }))}
                placeholder="TAX123456"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                className="input"
                value={form.customerDetails.address}
                onChange={(e) => setForm((p) => ({ ...p, customerDetails: { ...p.customerDetails, address: e.target.value } }))}
                placeholder="123 Main St, City, State"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <select className="input" value={form.currency} onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <select className="input" value={form.paymentMethod} onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}>
                <option value="">Select...</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Credit Card">Credit Card</option>
                <option value="PayPal">PayPal</option>
                <option value="Cash">Cash</option>
                <option value="Check">Check</option>
                <option value="Crypto">Crypto</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="useBranding"
              checked={form.useBranding}
              onChange={(e) => setForm((p) => ({ ...p, useBranding: e.target.checked }))}
              className="rounded"
            />
            <label htmlFor="useBranding" className="text-sm text-gray-700 font-medium">
              Use my branding logo on invoice
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button onClick={() => setStep(2)} className="btn-primary">
              Next: Add Items →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Items */}
      {step === 2 && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                <CubeIcon className="w-4 h-4 text-primary-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Invoice Items</h2>
            </div>
            <button onClick={addItem} className="btn-primary gap-2 text-sm">
              <PlusIcon className="w-4 h-4" />
              Add Item
            </button>
          </div>

          {/* Column headers */}
          {form.items.length > 0 && (
            <div className="hidden sm:grid grid-cols-12 gap-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <div className="col-span-1"></div>
              <div className="col-span-4">Product / Item</div>
              <div className="col-span-2">Quantity</div>
              <div className="col-span-2">Price</div>
              <div className="col-span-1">Tax%</div>
              <div className="col-span-1 text-right">Total</div>
              <div className="col-span-1"></div>
            </div>
          )}

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={form.items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {form.items.map((item, index) => (
                  <SortableItem
                    key={item.id}
                    item={item}
                    index={index}
                    onUpdate={updateItem}
                    onRemove={removeItem}
                    products={products}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {form.items.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
              <CubeIcon className="w-10 h-10 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No items added yet</p>
              <p className="text-gray-400 text-sm">Click "Add Item" to start</p>
            </div>
          )}

          {/* Totals */}
          {form.items.length > 0 && (
            <div className="border-t border-gray-100 pt-4 space-y-4">
              <div className="flex justify-end">
                <div className="w-full sm:w-72 space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium">{formatCurrency(subtotal, form.currency)}</span>
                  </div>
                  {taxAmount > 0 && (
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Tax</span>
                      <span className="font-medium">{formatCurrency(taxAmount, form.currency)}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Discount</span>
                    <select
                      value={form.discountType}
                      onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))}
                      className="text-xs border border-gray-200 rounded px-1 py-0.5"
                    >
                      <option value="fixed">$</option>
                      <option value="percent">%</option>
                    </select>
                    <input
                      type="number"
                      value={form.discount}
                      onChange={(e) => setForm((p) => ({ ...p, discount: parseFloat(e.target.value) || 0 }))}
                      min="0"
                      className="w-20 text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500 ml-auto"
                    />
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount Applied</span>
                      <span>-{formatCurrency(discountAmount, form.currency)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span className="text-primary-600">{formatCurrency(total, form.currency)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-2">
            <button onClick={() => setStep(1)} className="btn-secondary">← Back</button>
            <button onClick={() => setStep(3)} className="btn-primary">Next: Review →</button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Notes */}
      {step === 3 && (
        <div className="card p-6 space-y-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <span className="text-primary-600 font-bold text-sm">✓</span>
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Review & Finalize</h2>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Customer</h4>
              <p className="font-semibold text-gray-900">{form.customerDetails.name}</p>
              <p className="text-sm text-gray-500">{form.customerDetails.email}</p>
              {form.customerDetails.company && (
                <p className="text-sm text-gray-500">{form.customerDetails.company}</p>
              )}
            </div>
            <div className="text-sm text-right">
              <div className="space-y-1">
                <p className="text-gray-600">Items: <span className="font-semibold">{form.items.length}</span></p>
                <p className="text-gray-600">Currency: <span className="font-semibold">{form.currency}</span></p>
                {form.dueDate && <p className="text-gray-600">Due: <span className="font-semibold">{new Date(form.dueDate).toLocaleDateString()}</span></p>}
                <p className="text-lg font-bold text-primary-600">Total: {formatCurrency(total, form.currency)}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes to Customer</label>
            <textarea
              className="input resize-none"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Additional notes, bank details, payment instructions..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Terms & Conditions</label>
            <textarea
              className="input resize-none"
              rows={3}
              value={form.terms}
              onChange={(e) => setForm((p) => ({ ...p, terms: e.target.value }))}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-gray-100">
            <button onClick={() => setStep(2)} className="btn-secondary">← Back</button>
            <button
              onClick={() => handleSubmit('draft')}
              disabled={loading}
              className="btn-secondary flex-1"
            >
              {loading ? 'Saving...' : 'Save as Draft'}
            </button>
            <button
              onClick={() => handleSubmit('sent')}
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? 'Creating...' : 'Create & Send'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateInvoice;
