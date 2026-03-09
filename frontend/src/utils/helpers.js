export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount || 0);
};

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getStatusColor = (status) => {
  const colors = {
    draft: 'badge-gray',
    sent: 'badge-info',
    paid: 'badge-success',
    overdue: 'badge-danger',
    cancelled: 'badge-warning',
  };
  return colors[status] || 'badge-gray';
};

export const generateInvoiceNumber = () => {
  const prefix = 'INV';
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}-${timestamp}`;
};
