import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ClockIcon,
  PlusIcon,
  ArrowTrendingUpIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import { getStats } from '../../services/invoiceService';
import { getInvoices } from '../../services/invoiceService';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, icon: Icon, color, subtitle, trend }) => (
  <div className="card p-6 hover:shadow-card-lg transition-shadow duration-200">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-xl ${color === 'text-green-600' ? 'bg-green-50' : color === 'text-blue-600' ? 'bg-blue-50' : color === 'text-yellow-600' ? 'bg-yellow-50' : 'bg-red-50'}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
    </div>
    {trend !== undefined && (
      <div className="mt-3 flex items-center gap-1">
        <ArrowTrendingUpIcon className="w-4 h-4 text-green-500" />
        <span className="text-xs text-green-600 font-medium">{trend}% this month</span>
      </div>
    )}
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, invoicesRes] = await Promise.all([
          getStats(),
          getInvoices({ limit: 5, page: 1 }),
        ]);
        setStats(statsRes.data.data);
        setRecentInvoices(invoicesRes.data.data);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your invoice management</p>
        </div>
        <Link to="/invoices/create" className="btn-primary gap-2 self-start sm:self-auto">
          <PlusIcon className="w-4 h-4" />
          New Invoice
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats?.totalRevenue)}
          icon={CurrencyDollarIcon}
          color="text-green-600"
          subtitle="From paid invoices"
          trend={12}
        />
        <StatCard
          title="Total Invoices"
          value={stats?.totalInvoices || 0}
          icon={DocumentTextIcon}
          color="text-blue-600"
          subtitle="All time"
        />
        <StatCard
          title="Pending Amount"
          value={formatCurrency(stats?.pendingRevenue)}
          icon={ClockIcon}
          color="text-yellow-600"
          subtitle="Awaiting payment"
        />
        <StatCard
          title="Overdue"
          value={stats?.overdueInvoices || 0}
          icon={ExclamationCircleIcon}
          color="text-red-600"
          subtitle="Invoices overdue"
        />
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Draft', count: stats?.totalInvoices - stats?.paidInvoices - stats?.pendingInvoices - stats?.overdueInvoices || 0, color: 'bg-gray-100 text-gray-700 border-gray-200' },
          { label: 'Sent', count: stats?.pendingInvoices || 0, color: 'bg-blue-50 text-blue-700 border-blue-200' },
          { label: 'Paid', count: stats?.paidInvoices || 0, color: 'bg-green-50 text-green-700 border-green-200' },
          { label: 'Overdue', count: stats?.overdueInvoices || 0, color: 'bg-red-50 text-red-700 border-red-200' },
        ].map((item) => (
          <div key={item.label} className={`card border p-4 ${item.color}`}>
            <p className="text-2xl font-bold">{Math.max(0, item.count)}</p>
            <p className="text-sm font-medium mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Invoices */}
      <div className="card">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Invoices</h2>
          <Link to="/invoices" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            View all →
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentInvoices.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <DocumentTextIcon className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p>No invoices yet. Create your first invoice!</p>
            </div>
          ) : (
            recentInvoices.map((invoice) => (
              <div key={invoice._id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                    <DocumentTextIcon className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{invoice.invoiceNumber}</p>
                    <p className="text-xs text-gray-500">{invoice.customerDetails?.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={getStatusColor(invoice.status)}>
                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {formatCurrency(invoice.total, invoice.currency)}
                  </span>
                  <span className="text-xs text-gray-400 hidden sm:block">{formatDate(invoice.issueDate)}</span>
                  <Link
                    to={`/invoices/${invoice._id}`}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/invoices/create" className="card p-6 hover:shadow-card-lg transition-all group cursor-pointer">
          <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary-100 transition-colors">
            <PlusIcon className="w-6 h-6 text-primary-600" />
          </div>
          <h3 className="font-semibold text-gray-900">Create Invoice</h3>
          <p className="text-sm text-gray-500 mt-1">Generate a new invoice</p>
        </Link>
        <Link to="/customers" className="card p-6 hover:shadow-card-lg transition-all group cursor-pointer">
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
            <UserGroupIcon className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-900">Manage Customers</h3>
          <p className="text-sm text-gray-500 mt-1">Add or edit customers</p>
        </Link>
        <Link to="/products" className="card p-6 hover:shadow-card-lg transition-all group cursor-pointer">
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-100 transition-colors">
            <CheckCircleIcon className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="font-semibold text-gray-900">Manage Products</h3>
          <p className="text-sm text-gray-500 mt-1">Add or edit products</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
