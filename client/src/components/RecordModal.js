'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { recordsApi } from '../api/records.api';

export default function RecordModal({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    amount: '',
    type: 'INCOME',
    category: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await recordsApi.createRecord({
        ...formData,
        amount: Number(formData.amount)
      });
      onSuccess();
      onClose();
      setFormData({ amount: '', type: 'INCOME', category: '', description: '' });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-surface border border-border p-6 rounded-2xl shadow-xl w-full max-w-md relative z-10"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-muted hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-xl font-bold mb-6 text-foreground">Add New Record</h2>
          
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'INCOME' })}
                  className={`py-2 rounded-lg font-medium transition-colors ${
                    formData.type === 'INCOME' 
                      ? 'bg-emerald-green/20 text-emerald-green border border-emerald-green/30' 
                      : 'bg-background border border-border text-muted hover:text-foreground'
                  }`}
                >
                  Income
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'EXPENSE' })}
                  className={`py-2 rounded-lg font-medium transition-colors ${
                    formData.type === 'EXPENSE' 
                      ? 'bg-danger/20 text-danger border border-danger/30' 
                      : 'bg-background border border-border text-muted hover:text-foreground'
                  }`}
                >
                  Expense
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-muted mb-1">Amount</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:border-neon-green/50 outline-none transition-colors"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-muted mb-1">Category</label>
              <input 
                type="text" 
                required
                value={formData.category} // e.g., Salary, Rent, Groceries
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:border-neon-green/50 outline-none transition-colors"
                placeholder="e.g. Salary, Groceries"
              />
            </div>

            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              type="submit"
              className="w-full mt-4 bg-neon-green text-[#0B0D17] font-bold py-3 rounded-xl hover:bg-[#10B981] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(0,255,136,0.39)]"
            >
              {loading ? 'Saving...' : 'Save Record'}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
