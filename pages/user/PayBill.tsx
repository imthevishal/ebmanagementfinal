
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Bill, BillStatus } from '../../types';
import { MockDB } from '../../services/mockData';
import { CreditCard, ShieldCheck, CheckCircle2, ChevronLeft, Smartphone, Wallet, QrCode } from 'lucide-react';

interface PayBillProps {
  user: User;
}

const PayBill: React.FC<PayBillProps> = ({ user }) => {
  const { billId } = useParams();
  const navigate = useNavigate();
  const bills = MockDB.getUserBills(user.id);
  const bill = bills.find(b => b.id === billId);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'UPI'>('CARD');
  const [selectedUpiApp, setSelectedUpiApp] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState('');

  if (!bill) return <div>Bill not found</div>;

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardNumber(formatCardNumber(e.target.value));
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      const mode = paymentMethod === 'CARD' ? 'Credit Card' : `UPI (${selectedUpiApp || 'Generic'})`;
      MockDB.payBill(bill.id, user.id, mode);
      setIsProcessing(false);
      setIsSuccess(true);
    }, 2000);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-indigo-50/30">
        <div className="max-w-md w-full text-center bg-white p-12 rounded-[3rem] shadow-2xl border border-indigo-50 animate-in zoom-in-95 duration-500">
          <div className="inline-flex items-center justify-center p-6 bg-green-50 text-green-600 rounded-[2rem] mb-8">
            <CheckCircle2 size={64} strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tighter italic uppercase">Payment Confirmed</h2>
          <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left space-y-2">
            <div className="flex justify-between text-xs font-bold text-gray-500">
              <span>Transaction ID</span>
              <span className="text-gray-900 font-mono">#TXN-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-gray-500">
              <span>Amount Paid</span>
              <span className="text-indigo-600 font-black">₹{bill.amount}</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-gray-500">
              <span>Billing Cycle</span>
              <span className="text-gray-900 font-black">{bill.month}</span>
            </div>
          </div>
          <p className="text-gray-500 mb-10 font-medium leading-relaxed">The grid connection for <span className="text-indigo-600 font-bold">{bill.month}</span> has been settled. A digital transaction receipt is available in your billing history.</p>
          <button 
            onClick={() => navigate('/bills')}
            className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 uppercase tracking-widest text-xs"
          >
            Return to Ledger
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <button 
        onClick={() => navigate('/bills')}
        className="flex items-center space-x-2 text-indigo-600 font-black mb-8 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]"
      >
        <ChevronLeft size={16} strokeWidth={3} />
        <span>Return to Billing</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <h1 className="text-4xl font-black text-indigo-950 tracking-tighter italic uppercase">Settle Invoice</h1>
          
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700"></div>
            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6 flex items-center">
               <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full mr-2"></div>
               Usage Summary
            </h2>
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-gray-500">Cycle Month</span>
                <span className="font-black text-gray-900">{bill.month}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-gray-500">Units (kWh)</span>
                <span className="font-black text-indigo-600">{bill.units}</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Base Rate</span>
                <span className="font-bold text-gray-700">₹{(bill.amount * 0.82).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Grid Tax</span>
                <span className="font-bold text-gray-700">₹{(bill.amount * 0.18).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-end pt-6">
                <span className="text-xs font-black text-indigo-900 uppercase tracking-widest">Grand Total</span>
                <span className="text-4xl font-black text-indigo-900">₹{bill.amount}</span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-950 p-8 rounded-[2.5rem] text-white relative overflow-hidden shadow-2xl shadow-indigo-950/20">
            <div className="relative z-10">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-indigo-800 rounded-xl">
                  <ShieldCheck size={20} className="text-yellow-400" />
                </div>
                <p className="text-xs font-black uppercase tracking-widest">VoltPay Encryption Active</p>
              </div>
              <p className="text-indigo-300 text-sm font-medium leading-relaxed">Secure payment gateway. Your billing identity and financial details are anonymized using bank-grade security protocols.</p>
            </div>
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-900 rounded-full -mr-24 -mt-24 opacity-30"></div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
            <div className="flex bg-gray-50 p-1.5 rounded-2xl space-x-2 mb-10">
              <button 
                type="button" 
                onClick={() => setPaymentMethod('CARD')}
                className={`flex-1 py-4 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${paymentMethod === 'CARD' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <CreditCard size={18} />
                <span>Credit Card</span>
              </button>
              <button 
                type="button" 
                onClick={() => setPaymentMethod('UPI')}
                className={`flex-1 py-4 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${paymentMethod === 'UPI' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <Smartphone size={18} />
                <span>UPI Apps</span>
              </button>
            </div>

            <form onSubmit={handlePayment} className="space-y-8 animate-in fade-in duration-300">
              {paymentMethod === 'CARD' ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Cardholder Entity <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. JOHN DOE"
                      className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all text-gray-900 font-black placeholder:text-gray-300 uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Card Serial Number <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <CreditCard className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                      <input 
                        type="text" 
                        required
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        maxLength={19}
                        placeholder="0000 0000 0000 0000"
                        className="w-full pl-16 pr-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all text-gray-900 font-mono font-black placeholder:text-gray-300"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Valid Thru <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        required
                        placeholder="MM / YY"
                        className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all text-gray-900 font-black placeholder:text-gray-300"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">CVV / CVC <span className="text-red-500">*</span></label>
                      <input 
                        type="password" 
                        required
                        placeholder="•••"
                        className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all text-gray-900 font-black placeholder:text-gray-300"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8 text-center">
                  <div className="flex justify-center space-x-6 mb-10">
                    <button 
                      type="button"
                      onClick={() => setSelectedUpiApp('GPay')}
                      className="flex flex-col items-center group cursor-pointer"
                    >
                      <div className={`w-16 h-16 bg-white border-2 rounded-2xl flex items-center justify-center p-2 shadow-sm transition-all ${selectedUpiApp === 'GPay' ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-indigo-50 group-hover:border-indigo-200'}`}>
                        <img src="https://www.vectorlogo.zone/logos/google_pay/google_pay-icon.svg" alt="GPay" className={`w-10 h-10 transition-all ${selectedUpiApp === 'GPay' ? 'grayscale-0 scale-110' : 'grayscale group-hover:grayscale-0'}`} />
                      </div>
                      <span className={`text-[10px] font-black uppercase mt-2 ${selectedUpiApp === 'GPay' ? 'text-indigo-600' : 'text-gray-400'}`}>GPay</span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => setSelectedUpiApp('PhonePe')}
                      className="flex flex-col items-center group cursor-pointer"
                    >
                      <div className={`w-16 h-16 bg-white border-2 rounded-2xl flex items-center justify-center p-2 shadow-sm transition-all ${selectedUpiApp === 'PhonePe' ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-indigo-50 group-hover:border-indigo-200'}`}>
                        <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo.png" alt="PhonePe" className={`w-10 h-10 object-contain transition-all ${selectedUpiApp === 'PhonePe' ? 'grayscale-0 scale-110' : 'grayscale group-hover:grayscale-0'}`} />
                      </div>
                      <span className={`text-[10px] font-black uppercase mt-2 ${selectedUpiApp === 'PhonePe' ? 'text-indigo-600' : 'text-gray-400'}`}>PhonePe</span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => setSelectedUpiApp('Paytm')}
                      className="flex flex-col items-center group cursor-pointer"
                    >
                      <div className={`w-16 h-16 bg-white border-2 rounded-2xl flex items-center justify-center p-2 shadow-sm transition-all ${selectedUpiApp === 'Paytm' ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-indigo-50 group-hover:border-indigo-200'}`}>
                        <img src="https://www.vectorlogo.zone/logos/paytm/paytm-icon.svg" alt="Paytm" className={`w-10 h-10 transition-all ${selectedUpiApp === 'Paytm' ? 'grayscale-0 scale-110' : 'grayscale group-hover:grayscale-0'}`} />
                      </div>
                      <span className={`text-[10px] font-black uppercase mt-2 ${selectedUpiApp === 'Paytm' ? 'text-indigo-600' : 'text-gray-400'}`}>Paytm</span>
                    </button>
                  </div>

                  <div className="p-10 border-2 border-dashed border-gray-100 rounded-[2.5rem] bg-gray-50/30 flex flex-col items-center justify-center group hover:bg-gray-50 hover:border-indigo-200 transition-all">
                    <QrCode size={120} className={`mb-4 transition-all ${selectedUpiApp ? 'text-indigo-600 opacity-100 scale-110' : 'text-indigo-950 opacity-10 group-hover:opacity-100'}`} />
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      {selectedUpiApp ? `Scan with ${selectedUpiApp} or enter VPA below` : 'Select an app to scan QR or enter VPA'}
                    </p>
                  </div>

                  <div className="text-left">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Virtual Payment Address (VPA) <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Smartphone className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                      <input 
                        type="text" 
                        required
                        placeholder={selectedUpiApp ? `yourname@${selectedUpiApp.toLowerCase()}` : "username@upi"}
                        className="w-full pl-16 pr-6 py-5 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all text-gray-900 font-black placeholder:text-gray-300"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button 
                type="submit"
                disabled={isProcessing}
                className={`w-full font-black py-5 rounded-2xl shadow-2xl transition-all flex items-center justify-center space-x-3 active:scale-95 group disabled:opacity-70 uppercase tracking-[0.2em] text-sm ${
                  isProcessing ? 'bg-indigo-400 cursor-not-allowed text-indigo-100' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30'
                }`}
              >
                {isProcessing ? (
                  <>
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing Securely...</span>
                  </>
                ) : (
                  <>
                    <span>Settle ₹{bill.amount}</span>
                    <ShieldCheck size={20} className="group-hover:rotate-12 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest flex items-center justify-center space-x-2">
                <Wallet size={12} />
                <span>PCI-DSS COMPLIANT HUB</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayBill;
