/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  AlertTriangle, 
  Boxes, 
  Activity, 
  Layers, 
  CheckCircle,
  Truck,
  RotateCw,
  PlusCircle,
  Clock
} from "lucide-react";
import { AuditLog } from "../types.js";

interface DashboardStats {
  totalOrders: number;
  byStatus: Record<string, number>;
  lowStockAlerts: number;
  totalStockCount: number;
  slaBreached: number;
  slaWarning: number;
  throughputPerHour: number[];
  recentLogs: AuditLog[];
}

interface DashboardProps {
  onSimulateWebhook: () => void;
  statsRefreshTrigger: number;
}

export default function Dashboard({ onSimulateWebhook, statsRefreshTrigger }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard-stats");
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error("Failed to load dashboard stats", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [statsRefreshTrigger]);

  const triggerSync = async () => {
    setSyncing(true);
    // Simulate API sync delay
    setTimeout(() => {
      fetchStats();
      setSyncing(false);
    }, 1200);
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-500 font-medium">
        <RotateCw className="h-6 w-6 animate-spin mr-2 text-indigo-600" />
        <span>Loading Real-Time Supply Chain Telemetry...</span>
      </div>
    );
  }

  // Calculate some numbers
  const pendingCount = stats.byStatus.Pending || 0;
  const allocatedCount = stats.byStatus.Allocated || 0;
  const packedCount = stats.byStatus.Packed || 0;
  const shippedCount = stats.byStatus.Shipped || 0;
  const activeJobsTotal = pendingCount + allocatedCount + packedCount;

  // Render highly-detailed responsive SVG charts
  const maxThroughput = Math.max(...stats.throughputPerHour, 1);
  const chartHeight = 110;
  const chartWidth = 500;
  const points = stats.throughputPerHour.map((val, idx) => {
    const x = (idx / (stats.throughputPerHour.length - 1)) * chartWidth;
    const y = chartHeight - (val / maxThroughput) * (chartHeight - 15);
    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="space-y-6" id="dashboard-container">
      
      {/* Live Sync and Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold font-sans tracking-tight text-slate-900 flex items-center space-x-2">
            <Activity className="h-5 w-5 text-indigo-600" />
            <span>Supply Chain Live Operations Dashboard</span>
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Operational status and physical throughput telemetry of Tejgagon Central & Port Hub warehouses.
          </p>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={onSimulateWebhook}
            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2 px-3.5 rounded-lg shadow-sm flex items-center space-x-1.5 transition"
          >
            <PlusCircle className="h-4 w-4 text-emerald-500" />
            <span>Simulate Shop Shopify Webhook</span>
          </button>
          
          <button
            onClick={triggerSync}
            disabled={syncing}
            className="bg-[#1e293b] hover:bg-[#0f172a] text-white text-xs font-semibold py-2 px-3.5 rounded-lg shadow-sm flex items-center space-x-1.5 transition disabled:opacity-50"
          >
            <RotateCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "Synchronizing ERP..." : "Sync Order Engine"}</span>
          </button>
        </div>
      </div>

      {/* SLA and Warning Banner alerts */}
      {(stats.slaBreached > 0 || stats.slaWarning > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold">
                Critical SLA Alert - Action Required
              </p>
              <p className="text-xs text-amber-700">
                You have <span className="font-bold text-red-600">{stats.slaBreached} items</span> that have completely breached their 12/24 hour shipping SLA and <span className="font-semibold text-amber-800">{stats.slaWarning} items</span> approaching critical limits.
              </p>
            </div>
          </div>
          <div className="flex-shrink-0 text-xs bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-300 font-bold">
            Workstation Priority #1
          </div>
        </div>
      )}

      {/* Grid of Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Active Picking / Packing Queues */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Active Print Queues</span>
              <h3 className="text-2xl font-bold font-sans text-slate-900 mt-1">{activeJobsTotal} Orders</h3>
            </div>
            <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-lg">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-4 text-xs font-semibold text-slate-600 border-t border-slate-100 pt-3">
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
              <span>{pendingCount} Pending</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 inline-block" />
              <span>{allocatedCount} Alloc</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>{packedCount} Packed</span>
            </div>
          </div>
        </div>

        {/* Shipped Completion */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Dispatched Today</span>
              <h3 className="text-2xl font-bold font-sans text-emerald-600 mt-1">+{shippedCount}</h3>
            </div>
            <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-lg">
              <Truck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 text-[11px] text-slate-500 border-t border-slate-100 pt-3 flex items-center space-x-1">
            <span className="text-emerald-600 font-bold flex items-center">
              <TrendingUp className="h-3.5 w-3.5 mr-0.5" /> 100%
            </span>
            <span>carrier collection rate successfully recorded.</span>
          </div>
        </div>

        {/* Physical Stock Index */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Physical SKU Stock</span>
              <h3 className="text-2xl font-bold font-sans text-slate-900 mt-1">{stats.totalStockCount} Units</h3>
            </div>
            <div className="bg-sky-50 text-sky-600 p-2.5 rounded-lg">
              <Boxes className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 text-xs font-medium text-slate-500 border-t border-slate-100 pt-3">
            Active multi-warehouse bin structures are synchronized.
          </div>
        </div>

        {/* Stock Level Exceptions */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Stock Level Exceptions</span>
              <h3 className="text-2xl font-bold font-sans text-red-600 mt-1">{stats.lowStockAlerts} SKUs</h3>
            </div>
            <div className="bg-red-50 text-red-600 p-2.5 rounded-lg">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-500 border-t border-slate-100 pt-3">
            {stats.lowStockAlerts > 0 ? (
              <span className="text-red-600 font-semibold flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-ping inline-block" />
                <span>Re-order points exceeded! Check master SKUs.</span>
              </span>
            ) : (
              <span className="text-emerald-600 font-medium">All item reserves exceed safety bounds.</span>
            )}
          </div>
        </div>

      </div>

      {/* Main Charts & Logs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Shipping Throughput Chart (8 Columns) */}
        <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Label Printing and Shipping Throughput</h2>
              <p className="text-slate-400 text-[11px]">Aggregated shipments packed/dispatched over hourly operational cycles.</p>
            </div>
            <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold px-2 py-0.5 rounded-full">
              Live Feed
            </span>
          </div>

          {/* SVG Line Chart representing continuous metrics */}
          <div className="relative pt-4">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full overflow-visible">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2"/>
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0"/>
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="20" x2={chartWidth} y2="20" stroke="#f1f5f9" strokeDasharray="3,3" />
              <line x1="0" y1="55" x2={chartWidth} y2="55" stroke="#f1f5f9" strokeDasharray="3,3" />
              <line x1="0" y1="90" x2={chartWidth} y2="90" stroke="#f1f5f9" strokeDasharray="3,3" />

              {/* Shaded Area */}
              <path
                d={`M 0,${chartHeight} L ${points} L ${chartWidth},${chartHeight} Z`}
                fill="url(#chartGradient)"
              />

              {/* Connected Line */}
              <path
                d={`M ${points}`}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Points circles and tooltip triggers */}
              {stats.throughputPerHour.map((val, idx) => {
                const x = (idx / (stats.throughputPerHour.length - 1)) * chartWidth;
                const y = chartHeight - (val / maxThroughput) * (chartHeight - 15);
                return (
                  <g key={idx} className="group cursor-pointer">
                    <circle
                      cx={x}
                      cy={y}
                      r="4"
                      className="fill-indigo-600 stroke-white stroke-2"
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r="10"
                      className="fill-transparent hover:fill-indigo-500 hover:fill-opacity-10"
                    />
                    <title>{`Hour -${10 - idx}H: ${val} Labels printed`}</title>
                  </g>
                );
              })}
            </svg>
            
            {/* Chart X Labels */}
            <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-2 border-t border-slate-100 pt-2 px-1">
              <span>09:00</span>
              <span>11:00</span>
              <span>13:00</span>
              <span>15:00</span>
              <span>17:00</span>
              <span>19:00</span>
              <span>Current Cycle</span>
            </div>
          </div>
        </div>

        {/* Security Audit Feed (4 Columns) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 text-slate-800 space-y-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-500">Live Secure Audit Log Feed</h2>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[170px] mt-2 font-mono text-[11px] leading-tight text-slate-600">
            {stats.recentLogs.map((log) => (
              <div key={log.id} className="border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold mb-1">
                  <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className="bg-slate-50 text-slate-500 border border-slate-200/60 px-1.5 py-0.5 rounded uppercase text-[9px]">{log.module}</span>
                </div>
                <p className="text-slate-800">
                  <span className="text-indigo-600 font-bold">{log.action}: </span>
                  {log.details}
                </p>
                <span className="text-[9px] text-slate-400 block mt-0.5">Operator: {log.user} | Workstation: {log.workstation}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3 text-center text-[10px] text-slate-400 font-bold tracking-widest uppercase">
            SECURE REPOSITORY - SYNCING COMMITTED
          </div>
        </div>

      </div>

    </div>
  );
}
