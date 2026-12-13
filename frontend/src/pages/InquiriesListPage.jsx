import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import InquiryTable from '../components/dashboard/InquiryTable';
import InquiryDetailModal from '../components/dashboard/InquiryDetailModal';
import DeleteConfirmModal from '../components/dashboard/DeleteConfirmModal';
import Toast from '../components/common/Toast';
import PageTransition from '../components/common/PageTransition';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  RefreshCw, 
  X, 
  SlidersHorizontal 
} from 'lucide-react';

export default function InquiriesListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state synchronization
  const statusFilter = searchParams.get('status') || '';
  const initialSearch = searchParams.get('q') || '';
  const initialPage = parseInt(searchParams.get('page') || '1', 10);
  const initialSort = searchParams.get('sort') || 'latest';

  const [inquiries, setInquiries] = useState([]);
  const [pagination, setPagination] = useState({ page: initialPage, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  // Modals state
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [inquiryToDelete, setInquiryToDelete] = useState(null);

  // Toast notification state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  /**
   * Fetch Inquiries from Backend REST API
   */
  const fetchInquiries = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setLoading(true);

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (statusFilter) params.set('status', statusFilter);
      params.set('sort', initialSort);
      params.set('page', String(pagination.page));
      params.set('limit', String(pagination.limit));

      const response = await axiosClient.get(`/inquiries?${params.toString()}`);
      if (response.success && response.data) {
        setInquiries(response.data.inquiries || []);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load inquiries:', err);
      showToast(err.message || 'Failed to retrieve inquiries from server.', 'error');
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  }, [searchQuery, statusFilter, initialSort, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  // Handle Search Submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchQuery.trim()) {
      newParams.set('q', searchQuery.trim());
    } else {
      newParams.delete('q');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('q');
    newParams.set('page', '1');
    setSearchParams(newParams);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Handle Status Filter Change
  const handleStatusFilterChange = (status) => {
    const newParams = new URLSearchParams(searchParams);
    if (status) {
      newParams.set('status', status);
    } else {
      newParams.delete('status');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Handle Sort Change
  const handleSortChange = (sort) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('sort', sort);
    setSearchParams(newParams);
  };

  // Handle Pagination Page Change
  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(newPage));
    setSearchParams(newParams);
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  // Handle Status Update (Inline & Modal)
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const response = await axiosClient.patch(`/inquiries/${id}/status`, { status: newStatus });
      if (response.success) {
        showToast(response.message || `Inquiry status updated to ${newStatus}.`, 'success');
        // Update row in state immediately
        setInquiries(prev => prev.map(item => item.id === id ? { ...item, status: newStatus } : item));
      }
    } catch (err) {
      console.error('Status update error:', err);
      showToast(err.message || 'Failed to update status on MySQL.', 'error');
      throw err;
    }
  };

  // Handle Delete Confirmation
  const handleDeleteInquiry = async (id) => {
    try {
      const response = await axiosClient.delete(`/inquiries/${id}`);
      if (response.success) {
        showToast(response.message || 'Inquiry permanently deleted.', 'success');
        // Remove from state immediately and refresh
        setInquiries(prev => prev.filter(item => item.id !== id));
        fetchInquiries();
      }
    } catch (err) {
      console.error('Delete inquiry error:', err);
      showToast(err.message || 'Failed to delete inquiry.', 'error');
      throw err;
    }
  };

  const statusOptions = [
    { label: 'All Inquiries', value: '' },
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Completed', value: 'Completed' }
  ];

  return (
    <PageTransition className="space-y-6 pb-12">
      
      {/* Toast Alert Container */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Client Inquiries Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            View, search, filter, update workflow status, or delete inquiries stored in MySQL.
          </p>
        </div>

        <button
          onClick={() => fetchInquiries(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs self-start sm:self-auto cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh List'}</span>
        </button>
      </div>

      {/* Control Bar: Search, Status Filter, Sort */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-card flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-lg">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name or email..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:border-brand-500 focus:ring-4 focus:ring-brand-50 outline-none transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        {/* Filter Tabs & Sorting */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Status Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-bold">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleStatusFilterChange(opt.value)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-white text-slate-900 shadow-2xs font-extrabold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 text-xs">
            <div className="relative">
              <select
                value={initialSort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="pl-3 pr-8 py-2 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 outline-none focus:border-brand-500 cursor-pointer appearance-none text-xs"
              >
                <option value="latest">Sort: Latest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400">
                <ArrowUpDown className="w-3 h-3" />
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Inquiry Data Table */}
      <InquiryTable
        inquiries={inquiries}
        loading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
        onViewDetails={(inq) => setSelectedInquiry(inq)}
        onQuickStatusChange={handleUpdateStatus}
        onOpenDelete={(inq) => setInquiryToDelete(inq)}
      />

      {/* Details Modal */}
      <InquiryDetailModal
        inquiry={selectedInquiry}
        isOpen={!!selectedInquiry}
        onClose={() => setSelectedInquiry(null)}
        onUpdateStatus={handleUpdateStatus}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        inquiry={inquiryToDelete}
        isOpen={!!inquiryToDelete}
        onClose={() => setInquiryToDelete(null)}
        onConfirmDelete={handleDeleteInquiry}
      />

    </PageTransition>
  );
}
