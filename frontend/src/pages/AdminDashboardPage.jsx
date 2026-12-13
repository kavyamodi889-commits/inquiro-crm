import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import KpiCard from '../components/dashboard/KpiCard';
import StatusDistributionChart from '../components/dashboard/StatusDistributionChart';
import RecentInquiriesList from '../components/dashboard/RecentInquiriesList';
import { 
  Layers, 
  Clock, 
  PlayCircle, 
  CheckCircle2, 
  RefreshCw, 
  AlertCircle, 
  Loader2,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageTransition from '../components/common/PageTransition';

export default function AdminDashboardPage() {
  const { admin } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statsData, setStatsData] = useState({
    stats: { total: 0, pending: 0, in_progress: 0, completed: 0 },
    statusDistribution: [],
    serviceBreakdown: []
  });
  const [recentInquiries, setRecentInquiries] = useState([]);

  const fetchDashboardData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    setError('');

    try {
      const [statsRes, recentRes] = await Promise.all([
        axiosClient.get('/dashboard/stats'),
        axiosClient.get('/dashboard/recent-inquiries?limit=5')
      ]);

      if (statsRes.success) {
        setStatsData(statsRes.data);
      }
      if (recentRes.success) {
        setRecentInquiries(recentRes.data.inquiries || []);
      }
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError(err.message || 'Unable to retrieve real-time metrics from the database.');
    } finally {
      setLoading(false);
      if (isManualRefresh) setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <PageTransition className="space-y-8 pb-12">
      
      {/* Top Welcome & Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-brand-navy via-slate-900 to-indigo-950 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Live Database Overview</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {admin?.name || 'Administrator'}
          </h2>
          <p className="mt-1 text-sm text-slate-300 max-w-xl">
            Here is a consolidated overview of client inquiry requests, workflow progression, and technical demand metrics.
          </p>
        </div>

        <div className="relative z-10 flex-shrink-0">
          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Metrics'}</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchDashboardData(true)}
            className="text-xs font-bold underline hover:text-rose-900"
          >
            Retry Query
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-40 rounded-3xl bg-white border border-slate-200 animate-pulse p-6" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard
            title="Total Inquiries"
            count={statsData.stats.total}
            icon={Layers}
            colorTheme="indigo"
            filterLink="/admin/inquiries"
            description="All lifetime client inquiries"
          />

          <KpiCard
            title="Pending Inquiries"
            count={statsData.stats.pending}
            icon={Clock}
            colorTheme="amber"
            filterLink="/admin/inquiries?status=Pending"
            description="Awaiting initial team review"
          />

          <KpiCard
            title="In Progress"
            count={statsData.stats.in_progress}
            icon={PlayCircle}
            colorTheme="blue"
            filterLink="/admin/inquiries?status=In Progress"
            description="Active scope & consultation"
          />

          <KpiCard
            title="Completed"
            count={statsData.stats.completed}
            icon={CheckCircle2}
            colorTheme="emerald"
            filterLink="/admin/inquiries?status=Completed"
            description="Resolved / Proposal closed"
          />
        </div>
      )}

      {/* Visual Chart & Demand Ranking Section */}
      {!loading && (
        <StatusDistributionChart
          stats={statsData.stats}
          serviceBreakdown={statsData.serviceBreakdown}
        />
      )}

      {/* Recent Activity List */}
      {!loading && (
        <RecentInquiriesList inquiries={recentInquiries} />
      )}

    </PageTransition>
  );
}
