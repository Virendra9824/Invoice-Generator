import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  PencilIcon,
} from '@heroicons/react/24/outline';
import { getInvoice, updateInvoice } from '../../services/invoiceService';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const InvoicePreview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const invoiceRef = useRef(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const { data } = await getInvoice(id);
        setInvoice(data.data);
      } catch (error) {
        toast.error('Failed to load invoice');
        navigate('/invoices');
      } finally {
        setLoading(false);
      }
    };
    fetchInvoice();
  }, [id]);

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      const element = invoiceRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`${invoice.invoiceNumber}.pdf`);
      toast.success('Invoice downloaded!');
    } catch (error) {
      toast.error('Download failed');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!invoice) return null;

  const { user: invoiceUser, customerDetails, items, currency } = invoice;

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <Link to="/invoices" className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-500">
            <ArrowLeftIcon className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{invoice.invoiceNumber}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={getStatusColor(invoice.status)}>
                {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
              </span>
              <span className="text-gray-400 text-xs">{formatDate(invoice.issueDate)}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2 no-print">
          <button
            onClick={handlePrint}
            className="btn-secondary gap-2"
          >
            <PrinterIcon className="w-4 h-4" />
            Print
          </button>
          <button
            onClick={downloadPDF}
            disabled={downloading}
            className="btn-primary gap-2"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            {downloading ? 'Generating PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* Invoice Document */}
      <div
        ref={invoiceRef}
        className="bg-white rounded-2xl shadow-card-lg border border-gray-100 overflow-hidden"
        style={{ maxWidth: '860px', margin: '0 auto' }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-900 px-8 py-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              {invoice.useBranding && (
                <div className="mb-3">
                  <img
                    src="/assets/logo.png"
                    alt="Company Logo"
                    className="h-12 object-contain brightness-0 invert"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              )}
              <h2 className="text-2xl font-bold">{invoiceUser?.companyName || invoiceUser?.name}</h2>
              {invoiceUser?.companyAddress && (
                <p className="text-primary-200 text-sm mt-1">{invoiceUser.companyAddress}</p>
              )}
              {invoiceUser?.companyEmail && (
                <p className="text-primary-200 text-sm">{invoiceUser.companyEmail}</p>
              )}
              {invoiceUser?.companyPhone && (
                <p className="text-primary-200 text-sm">{invoiceUser.companyPhone}</p>
              )}
            </div>
            <div className="text-right">
              <h1 className="text-4xl font-black tracking-tight">INVOICE</h1>
              <p className="text-primary-200 text-xl font-bold mt-1">{invoice.invoiceNumber}</p>
            </div>
          </div>
        </div>

        <div className="px-8 py-6">
          {/* Bill To & Dates */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Bill To</h3>
              <p className="font-bold text-gray-900 text-lg">{customerDetails?.name}</p>
              {customerDetails?.company && <p className="text-gray-600">{customerDetails.company}</p>}
              {customerDetails?.email && <p className="text-gray-500 text-sm">{customerDetails.email}</p>}
              {customerDetails?.phone && <p className="text-gray-500 text-sm">{customerDetails.phone}</p>}
              {customerDetails?.address && <p className="text-gray-500 text-sm mt-1">{customerDetails.address}</p>}
              {customerDetails?.taxId && (
                <p className="text-gray-400 text-xs mt-1">Tax ID: {customerDetails.taxId}</p>
              )}
            </div>
            <div className="text-right space-y-2">
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Issue Date:</span>
                  <span className="font-semibold">{formatDate(invoice.issueDate)}</span>
                </div>
                {invoice.dueDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Due Date:</span>
                    <span className="font-semibold text-red-600">{formatDate(invoice.dueDate)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Currency:</span>
                  <span className="font-semibold">{currency}</span>
                </div>
                {invoice.paymentMethod && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Payment:</span>
                    <span className="font-semibold">{invoice.paymentMethod}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Status:</span>
                  <span className={`badge ${getStatusColor(invoice.status)}`}>
                    {invoice.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-6">
            <table className="w-full">
              <thead>
                <tr className="bg-primary-600 text-white">
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider rounded-l-lg">#</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider">Item</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider">Qty</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider">Unit Price</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider">Tax</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider rounded-r-lg">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                    <td className="px-4 py-3 text-sm text-gray-400 font-medium">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                      {item.description && (
                        <p className="text-xs text-gray-400 mt-0.5">{item.description}</p>
                      )}
                      {item.unit && <span className="text-xs text-primary-600 font-medium">per {item.unit}</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-gray-700">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-700">
                      {formatCurrency(item.price, currency)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-gray-400">{item.taxRate || 0}%</td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">
                      {formatCurrency(item.total + (item.total * (item.taxRate || 0)) / 100, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-72 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium">{formatCurrency(invoice.subtotal, currency)}</span>
              </div>
              {invoice.taxAmount > 0 && (
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax</span>
                  <span className="font-medium">{formatCurrency(invoice.taxAmount, currency)}</span>
                </div>
              )}
              {invoice.discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>-{formatCurrency(invoice.discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-black text-gray-900 pt-3 border-t-2 border-primary-600">
                <span>TOTAL DUE</span>
                <span className="text-primary-600">{formatCurrency(invoice.total, currency)}</span>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          {(invoice.notes || invoice.terms) && (
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-gray-100">
              {invoice.notes && (
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Notes</h4>
                  <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Terms & Conditions</h4>
                  <p className="text-sm text-gray-500 whitespace-pre-line">{invoice.terms}</p>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">
              Thank you for your business! • Generated by InvoiceGen Pro
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
