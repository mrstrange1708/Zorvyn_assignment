'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { dashboardApi } from '../../api/dashboard.api';
import { recordsApi } from '../../api/records.api';

const CardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
      ease: 'easeOut',
    },
  }),
};

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [summaryRes, recordsRes] = await Promise.all([
          dashboardApi.getSummary(),
          recordsApi.getRecords({ limit: 5 })
        ]);
        setSummary(summaryRes.data);
        // Backend now returns { data: { records, meta } }
        setRecentRecords(recordsRes.data?.records || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted mt-1">Welcome back! Here's an overview of your finances.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-card h-32 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div custom={0} initial="hidden" animate="visible" variants={CardVariants} className="glass-card p-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <DollarSign className="w-24 h-24 text-neon-green" />
              </div>
              <p className="text-muted font-medium mb-2 relative z-10">Total Balance</p>
              <h3 className="text-3xl font-bold text-foreground relative z-10 neon-text-glow">
                ${Number(summary?.netBalance || 0).toFixed(2)}
              </h3>
            </motion.div>

            <motion.div custom={1} initial="hidden" animate="visible" variants={CardVariants} className="glass-card p-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <TrendingUp className="w-24 h-24 text-emerald-green" />
              </div>
              <p className="text-muted font-medium mb-2 relative z-10">Income</p>
              <h3 className="text-3xl font-bold text-emerald-green relative z-10">
                +${Number(summary?.totalIncome || 0).toFixed(2)}
              </h3>
            </motion.div>

            <motion.div custom={2} initial="hidden" animate="visible" variants={CardVariants} className="glass-card p-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <TrendingDown className="w-24 h-24 text-danger" />
              </div>
              <p className="text-muted font-medium mb-2 relative z-10">Expenses</p>
              <h3 className="text-3xl font-bold text-danger relative z-10">
                -${Number(summary?.totalExpense || 0).toFixed(2)}
              </h3>
            </motion.div>
          </div>

          <motion.div custom={3} initial="hidden" animate="visible" variants={CardVariants} className="glass-panel p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Activity className="w-5 h-5 text-neon-green" />
                Recent Transactions
              </h2>
            </div>
            
            <div className="space-y-4">
              {recentRecords.length === 0 ? (
                <p className="text-center text-muted py-8">No recent transactions found.</p>
              ) : (
                recentRecords.map((record, index) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (index * 0.1) }}
                    key={record.id} 
                    className="flex items-center justify-between p-4 rounded-xl hover:bg-surface-hover transition-colors border border-transparent hover:border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full ${record.type === 'INCOME' ? 'bg-emerald-green/10 text-emerald-green' : 'bg-danger/10 text-danger'}`}>
                        {record.type === 'INCOME' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{record.category}</p>
                        <p className="text-xs text-muted">
                          {new Date(record.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${record.type === 'INCOME' ? 'text-emerald-green' : 'text-danger'}`}>
                        {record.type === 'INCOME' ? '+' : '-'}${Number(record.amount || 0).toFixed(2)}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </DashboardLayout>
  );
}
