
import React, { useState, useEffect } from 'react';
import { Mail, X, Bell, Hash, ShieldCheck } from 'lucide-react';

interface Email {
  id: string;
  subject: string;
  to: string;
  body: React.ReactNode;
  time: string;
}

export const useEmailSimulator = () => {
  const [emails, setEmails] = useState<Email[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const sendEmail = (email: Omit<Email, 'id' | 'time'>) => {
    const newEmail = {
      ...email,
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString(),
    };
    setEmails(prev => [newEmail, ...prev]);
    setUnreadCount(prev => prev + 1);
  };

  return { emails, unreadCount, setUnreadCount, sendEmail };
};

// Global-ish state simulation
let globalSendEmail: (email: any) => void = () => {};

export const triggerEmail = (email: any) => globalSendEmail(email);

const EmailSimulator: React.FC = () => {
  const { emails, unreadCount, setUnreadCount, sendEmail } = useEmailSimulator();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  useEffect(() => {
    globalSendEmail = sendEmail;
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      <button 
        onClick={() => {
          setIsOpen(!isOpen);
          setUnreadCount(0);
        }}
        className="relative p-4 bg-indigo-600 text-white rounded-full shadow-2xl hover:bg-indigo-700 transition-all hover:scale-110 active:scale-95 group"
      >
        <Mail size={24} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-bounce">
            {unreadCount}
          </span>
        )}
        <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Virtual System Inbox
        </div>
      </button>

      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 md:w-96 bg-white rounded-[2rem] shadow-2xl border border-indigo-100 overflow-hidden animate-in slide-in-from-bottom-4">
          <div className="p-6 bg-indigo-600 text-white flex justify-between items-center">
            <h3 className="font-bold flex items-center space-x-2">
              <Bell size={18} />
              <span>System Notifications</span>
            </h3>
            <button onClick={() => setIsOpen(false)}><X size={20} /></button>
          </div>
          
          <div className="max-h-[400px] overflow-y-auto">
            {emails.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-gray-400 text-sm font-medium italic">Your virtual inbox is empty.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {emails.map(email => (
                  <button 
                    key={email.id} 
                    onClick={() => setSelectedEmail(email)}
                    className="w-full text-left p-4 hover:bg-indigo-50 transition-colors"
                  >
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{email.time}</p>
                    <p className="font-bold text-gray-800 text-sm truncate">{email.subject}</p>
                    <p className="text-xs text-gray-500 truncate">To: {email.to}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {selectedEmail && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[10000] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setSelectedEmail(null)}
        >
          <div 
            className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h4 className="font-black text-gray-900">{selectedEmail.subject}</h4>
                <p className="text-xs text-gray-400 font-medium">Recipient: {selectedEmail.to}</p>
              </div>
              <button onClick={() => setSelectedEmail(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            <div className="p-8">
              <div className="prose prose-sm text-gray-600 max-w-none">
                {selectedEmail.body}
              </div>
            </div>
            <div className="p-6 bg-indigo-50 text-center">
              <button 
                onClick={() => setSelectedEmail(null)}
                className="text-indigo-600 font-bold text-sm hover:underline"
              >
                Close Email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailSimulator;
