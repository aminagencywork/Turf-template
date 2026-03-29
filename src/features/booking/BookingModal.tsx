import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import React, { useState } from 'react';

interface BookingModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  onClose: () => void;
  onSubmit: (name: string, phone: string) => void;
  selectedDate: string;
  selectedSlots: string[];
}

export const BookingModal = ({ isOpen, isLoading, onClose, onSubmit, selectedDate, selectedSlots }: BookingModalProps) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const validate = () => {
    const newErrors: { name?: string; phone?: string } = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) newErrors.phone = 'Invalid phone number (10 digits required)';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(name, phone);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-3xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-green-600 text-white">
              <div>
                <h2 className="text-2xl font-bold">Complete Booking</h2>
                <p className="text-green-100 text-sm mt-1">
                  {selectedDate} • {selectedSlots.length} slot{selectedSlots.length > 1 ? 's' : ''}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {selectedSlots.map(slot => (
                    <span key={slot} className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 ml-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className={`w-full p-4 rounded-xl border-2 outline-hidden transition-all ${
                    errors.name ? 'border-red-500 bg-red-50' : 'border-gray-100 focus:border-green-500 bg-gray-50'
                  }`}
                />
                {errors.name && <p className="text-red-500 text-xs font-medium ml-1">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 ml-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className={`w-full p-4 rounded-xl border-2 outline-hidden transition-all ${
                    errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-100 focus:border-green-500 bg-gray-50'
                  }`}
                />
                {errors.phone && <p className="text-red-500 text-xs font-medium ml-1">{errors.phone}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-4 font-bold rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 text-white shadow-green-200'
                }`}
              >
                {isLoading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                    />
                    Processing...
                  </>
                ) : (
                  'Book via WhatsApp'
                )}
              </button>
              
              <p className="text-center text-xs text-gray-400">
                By clicking, you will be redirected to WhatsApp to confirm your booking.
              </p>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
