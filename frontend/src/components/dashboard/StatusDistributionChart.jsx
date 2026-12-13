import React from 'react';
import { PieChart, Layers, CheckCircle2, Clock, PlayCircle } from 'lucide-react';

export default function StatusDistributionChart({ stats, serviceBreakdown = [] }) {
  const total = stats?.total || 0;
  const pending = stats?.pending || 0;
  const inProgress = stats?.in_progress || 0;
  const completed = stats?.completed || 0;

  // Percentage calculations
  const pendingPct = total > 0 ? Math.round((pending / total) * 100) : 0;
  const inProgressPct = total > 0 ? Math.round((inProgress / total) * 100) : 0;
  const completedPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      
      {/* Card 1: Status Distribution */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600">
              <PieChart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Inquiry Status Breakdown</h3>
              <p className="text-xs text-slate-500">Real-time distribution from MySQL</p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            {total} Total
          </span>
        </div>

        {/* Multi-segment Progress Bar */}
        <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden flex gap-0.5 p-0.5 mb-8">
          {pendingPct > 0 && (
            <div 
              style={{ width: `${pendingPct}%` }}
              title={`Pending: ${pending} (${pendingPct}%)`}
              className="h-full bg-amber-500 rounded-l-full transition-all duration-500" 
            />
          )}
          {inProgressPct > 0 && (
            <div 
              style={{ width: `${inProgressPct}%` }}
              title={`In Progress: ${inProgress} (${inProgressPct}%)`}
              className="h-full bg-blue-500 transition-all duration-500" 
            />
          )}
          {completedPct > 0 && (
            <div 
              style={{ width: `${completedPct}%` }}
              title={`Completed: ${completed} (${completedPct}%)`}
              className="h-full bg-emerald-500 rounded-r-full transition-all duration-500" 
            />
          )}
        </div>

        {/* Detailed Breakdown Legend List */}
        <div className="space-y-4">
          
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/50 border border-amber-100">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Pending Review</span>
              </div>
            </div>
            <div className="text-right font-mono">
              <span className="text-sm font-bold text-slate-900">{pending}</span>
              <span className="text-xs text-slate-500 ml-2">({pendingPct}%)</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-blue-50/50 border border-blue-100">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <PlayCircle className="w-4 h-4 text-blue-600" />
                <span>In Progress</span>
              </div>
            </div>
            <div className="text-right font-mono">
              <span className="text-sm font-bold text-slate-900">{inProgress}</span>
              <span className="text-xs text-slate-500 ml-2">({inProgressPct}%)</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Completed</span>
              </div>
            </div>
            <div className="text-right font-mono">
              <span className="text-sm font-bold text-slate-900">{completed}</span>
              <span className="text-xs text-slate-500 ml-2">({completedPct}%)</span>
            </div>
          </div>

        </div>
      </div>

      {/* Card 2: Service Demand Breakdown */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-card flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Demand by Service Category</h3>
                <p className="text-xs text-slate-500">Ranked by volume of inquiries</p>
              </div>
            </div>
          </div>

          {serviceBreakdown.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No service inquiry records found.</p>
          ) : (
            <div className="space-y-3.5">
              {serviceBreakdown.map((item) => {
                const itemPct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                return (
                  <div key={item.service} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span className="truncate max-w-[200px]">{item.service}</span>
                      <span className="font-mono text-slate-500">{item.count} ({itemPct}%)</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div 
                        style={{ width: `${itemPct}%` }}
                        className="h-full bg-brand-500 rounded-full transition-all duration-500" 
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 text-2xs text-slate-400 flex items-center justify-between">
          <span>Categorized by client interest</span>
          <span>Aggregated dynamically</span>
        </div>
      </div>

    </div>
  );
}
