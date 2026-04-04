'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Plus, Search, Filter } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { recordsApi } from '../../api/records.api';
import { useAuthStore } from '../../store/authStore';
import RecordModal from '../../components/RecordModal';

export default function Records() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const user = useAuthStore((state) => state.user);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const params = {
        ...(filter !== 'ALL' && { type: filter }),
        ...(searchQuery && { search: searchQuery }),
      };
      const res = await recordsApi.getRecords(params);
      // Backend paginated response is { success, message, data: { records, meta } }
      setRecords(res.data?.records || []);
    } catch (error) {
      console.error('Failed to fetch records', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecords();
    }, 300); // 300ms debounce
    return () => clearTimeout(timer);
  }, [filter, searchQuery]);

  // Records are now filtered server-side for better performance
  const filteredRecords = records;

  return (
    <DashboardLayout>
      <RecordModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchRecords} 
      />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Transactions</h1>
          <p className="text-muted mt-1">View and manage your transaction history.</p>
        </div>
        {user?.role !== 'VIEWER' && (
          <motion.button 
            onClick={() => setIsModalOpen(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-neon-green text-[#0B0D17] font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-[#10B981] transition-colors shadow-[0_4px_14px_0_rgba(0,255,136,0.39)]"
          >
            <Plus className="w-5 h-5" />
            Add Record
          </motion.button>
        )}
      </div>

      <div className="glass-panel p-4 mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex bg-surface rounded-lg p-1 w-full sm:w-auto overflow-x-auto">
          {['ALL', 'INCOME', 'EXPENSE'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all mr-1 ${
                filter === f 
                  ? 'bg-neon-green text-[#0B0D17] shadow-md' 
                  : 'text-muted hover:text-foreground'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="bg-surface border border-border rounded-lg px-3 py-1.5 flex flex-1 sm:w-64 focus-within:border-neon-green/50 transition-colors">
            <Search className="w-4 h-4 text-muted mr-2 my-auto" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by category..." 
              className="bg-transparent border-none outline-none text-sm text-foreground w-full"
            />
          </div>
          <button 
            onClick={() => { setFilter('ALL'); setSearchQuery(''); }}
            title="Reset Filters"
            className="p-2 bg-surface border border-border rounded-lg text-muted hover:text-foreground hover:border-neon-green/50 transition-all"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-16 bg-surface/50 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted">
            <FileText className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">No matching records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface/30">
                  <th className="p-4 text-sm font-medium text-muted">Date</th>
                  <th className="p-4 text-sm font-medium text-muted">Category</th>
                  <th className="p-4 text-sm font-medium text-muted">Type</th>
                  <th className="p-4 text-sm font-medium text-muted text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredRecords.map((record, i) => (
                    <motion.tr 
                      key={record.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-b border-border/50 hover:bg-surface-hover/50 transition-colors group"
                    >
                      <td className="p-4 text-sm text-muted">
                        {new Date(record.date).toLocaleDateString()}
                      </td>
                      <td className="p-4 font-medium text-foreground">
                        {record.category}
                      </td>
                      <td className="p-4">
                        <span className={`inline-block px-2 py-1 rounded-md text-xs font-bold ${
                          record.type === 'INCOME' 
                            ? 'bg-emerald-green/10 text-emerald-green border border-emerald-green/20' 
                            : 'bg-danger/10 text-danger border border-danger/20'
                        }`}>
                          {record.type}
                        </span>
                      </td>
                      <td className={`p-4 text-right font-bold ${
                        record.type === 'INCOME' ? 'text-emerald-green' : 'text-danger'
                      }`}>
                        {record.type === 'INCOME' ? '+' : '-'}${Number(record.amount || 0).toFixed(2)}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
