
import React, { useState } from 'react';
import { User, Bill, BillStatus } from '../../types';
import { MockDB } from '../../services/mockData';
import { Search, Download, Eye, Zap, Printer, X, ArrowLeft } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

interface ViewBillsProps {
  user: User;
}

const ViewBills: React.FC<ViewBillsProps> = ({ user }) => {
  const bills = MockDB.getUserBills(user.id);
  const navigate = useNavigate();
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = (bill: Bill) => {
    const content = `
VOLTFLOW - ELECTRICITY BILL RECEIPT
-----------------------------------
Invoice ID: #${bill.id.toUpperCase()}
Month: ${bill.month}
Due Date: ${bill.dueDate}
Status: ${bill.status}

CUSTOMER DETAILS
Name: ${user.name}
Meter ID: ${user.meterNo}
Address: ${user.address}

BILLING DATA
Current Reading: ${bill.currReading} kWh
Previous Reading: ${bill.prevReading} kWh
Net Units Consumed: ${bill.units} kWh

FINANCIAL SUMMARY
Subtotal: INR ${(bill.amount * 0.82).toFixed(2)}
Tax (GST 18%): INR ${(bill.amount * 0.18).toFixed(2)}
-----------------------------------
TOTAL PAYABLE: INR ${bill.amount.toFixed(2)}
-----------------------------------
Generated on: ${new Date().toLocaleString()}
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `VoltFlow_Bill_${bill.id}_${bill.month.replace(' ', '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Dashboard</span>
      </Link>

      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-indigo-900 uppercase italic tracking-tighter">Billing History</h1>
          <p className="text-gray-500 font-medium tracking-tight">Track and pay your grid-supplied electricity invoices</p>
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter by billing period or status..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-600/5 transition-all font-bold"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-100">
              <tr>
                <th className="px-8 py-5">Invoice ID</th>
                <th className="px-8 py-5">Billing Cycle</th>
                <th className="px-8 py-5">Consumption</th>
                <th className="px-8 py-5">Amount</th>
                <th className="px-8 py-5">Due Date</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-center">Protocol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {bills.map((bill) => (
                <tr key={bill.id} className="hover:bg-indigo-50/20 transition-colors group">
                  <td className="px-8 py-6 font-mono text-xs font-bold text-gray-400">#{bill.id.toUpperCase()}</td>
                  <td className="px-8 py-6 font-black text-gray-800 text-sm">{bill.month}</td>
                  <td className="px-8 py-6 text-gray-600 font-bold text-sm">{bill.units} kWh</td>
                  <td className="px-8 py-6 font-black text-gray-900 text-base">₹{bill.amount}</td>
                  <td className="px-8 py-6 text-gray-500 font-bold text-xs">{bill.dueDate}</td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                      bill.status === BillStatus.PAID 
                        ? 'bg-green-50 text-green-700 border-green-100' 
                        : bill.status === BillStatus.OVERDUE 
                        ? 'bg-red-50 text-red-700 border-red-100' 
                        : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {bill.status}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center justify-center space-x-2">
                      <button 
                        onClick={() => setSelectedBill(bill)}
                        className="p-2.5 text-indigo-600 hover:bg-white hover:shadow-lg rounded-xl transition-all"
                        title="View Receipt"
                      >
                        <Eye size={20} strokeWidth={2.5} />
                      </button>
                      {bill.status !== BillStatus.PAID && (
                        <button 
                          onClick={() => navigate(`/pay/${bill.id}`)}
                          className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                        >
                          Settle Now
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bill Receipt Modal (unchanged except minor style polish) */}
      {selectedBill && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setSelectedBill(null)}
        >
          <div 
            id="print-receipt" 
            className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8">
              <div className="flex justify-between items-start mb-10">
                <div className="flex items-center space-x-2">
                  <div className="bg-indigo-600 p-2 rounded-lg">
                    <Zap size={20} className="text-white fill-current" />
                  </div>
                  <span className="text-2xl font-bold text-indigo-900 tracking-tighter uppercase italic">VoltFlow</span>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="text-right">
                    <h3 className="text-xl font-bold text-gray-800 uppercase tracking-tighter">Tax Invoice</h3>
                    <p className="text-gray-500 text-sm font-mono">#{selectedBill.id.toUpperCase()}</p>
                  </div>
                  <button onClick={() => setSelectedBill(null)} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all print-hide">
                    <X size={20} strokeWidth={3} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-10">
                <div>
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Bill To</h4>
                  <p className="font-black text-gray-800">{user.name}</p>
                  <p className="text-sm text-gray-500 leading-relaxed font-medium">{user.address}</p>
                  <p className="text-xs font-mono font-bold text-indigo-600 mt-2 bg-indigo-50 inline-block px-2 py-1 rounded">Meter ID: {user.meterNo}</p>
                </div>
                <div className="text-right">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Billing Details</h4>
                  <p className="text-sm text-gray-600 font-medium">Period: <span className="font-black text-gray-900">{selectedBill.month}</span></p>
                  <p className="text-sm text-gray-600 font-medium">Due Date: <span className="font-black text-gray-900">{selectedBill.dueDate}</span></p>
                  <p className="text-sm text-gray-600 font-medium uppercase">Status: <span className={`font-black ${selectedBill.status === BillStatus.PAID ? 'text-green-600' : 'text-amber-600'}`}>{selectedBill.status}</span></p>
                </div>
              </div>

              <div className="border border-gray-100 rounded-[2rem] overflow-hidden mb-8">
                <table className="w-full">
                  <thead className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                    <tr>
                      <th className="px-6 py-3 text-left">Grid Metrics</th>
                      <th className="px-6 py-3 text-right">Reading (kWh)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-bold text-gray-700">
                    <tr>
                      <td className="px-6 py-4 text-sm">Current Meter Reading</td>
                      <td className="px-6 py-4 text-sm text-right font-mono">{selectedBill.currReading}</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 text-sm">Previous Meter Reading</td>
                      <td className="px-6 py-4 text-sm text-right font-mono">{selectedBill.prevReading}</td>
                    </tr>
                    <tr className="bg-indigo-50/30">
                      <td className="px-6 py-4 text-sm font-black text-indigo-900">Net Energy Consumed</td>
                      <td className="px-6 py-4 text-sm text-right font-black text-indigo-900">{selectedBill.units} kWh</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-full max-w-xs space-y-3">
                  <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    <span>Base Component</span>
                    <span>₹{(selectedBill.amount * 0.82).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    <span>Grid Tax (18%)</span>
                    <span>₹{(selectedBill.amount * 0.18).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-3xl font-black text-indigo-900 pt-3 border-t-4 border-indigo-50 italic uppercase tracking-tighter">
                    <span>Total</span>
                    <span>₹{selectedBill.amount}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center print-hide">
              <button 
                onClick={() => setSelectedBill(null)}
                className="text-gray-400 font-black uppercase text-[10px] tracking-widest hover:text-gray-800 transition-colors flex items-center space-x-2"
              >
                <X size={16} strokeWidth={3} />
                <span>Dismiss</span>
              </button>
              <div className="flex space-x-3">
                <button 
                  onClick={handlePrint}
                  className="flex items-center space-x-2 bg-white border border-gray-200 px-6 py-3 rounded-2xl text-gray-700 font-black uppercase text-[10px] tracking-widest hover:bg-gray-100 transition-all shadow-sm"
                >
                  <Printer size={16} />
                  <span>Hard Copy</span>
                </button>
                <button 
                  onClick={() => handleDownload(selectedBill)}
                  className="flex items-center space-x-2 bg-indigo-600 px-6 py-3 rounded-2xl text-white font-black uppercase text-[10px] tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                >
                  <Download size={16} />
                  <span>Digitize (.txt)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewBills;
