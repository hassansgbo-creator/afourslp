/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { PrintJobLog } from "../types.js";
import { 
  Printer, 
  Trash2, 
  Play, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  RefreshCw, 
  Copy, 
  Eye, 
  AlertCircle, 
  Settings,
  Sliders,
  Sparkles,
  Info,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp
} from "lucide-react";

interface PrintQueueProps {
  printQueue: PrintJobLog[];
  onClearQueue: () => void;
  onRetryJob: (job: PrintJobLog) => Promise<void>;
  onAddSimulatedJob?: (name: string, type: string, printer: string) => void;
}

export default function PrintQueue({
  printQueue,
  onClearQueue,
  onRetryJob,
  onAddSimulatedJob
}: PrintQueueProps) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<'all' | 'queued' | 'printing' | 'completed' | 'failed'>('all');
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  // Filter print queue based on status and search query
  const filteredQueue = printQueue.filter((job) => {
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    const matchesSearch = 
      job.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.templateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.printerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      Object.entries(job.variables).some(([k, v]) => 
        k.toLowerCase().includes(searchTerm.toLowerCase()) || 
        v.toLowerCase().includes(searchTerm.toLowerCase())
      );
    return matchesStatus && matchesSearch;
  });

  // KPI calculations
  const totalCount = printQueue.length;
  const queuedCount = printQueue.filter(j => j.status === 'queued').length;
  const printingCount = printQueue.filter(j => j.status === 'printing').length;
  const completedCount = printQueue.filter(j => j.status === 'completed').length;
  const failedCount = printQueue.filter(j => j.status === 'failed').length;

  const handleCopyCode = (id: string, code?: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRetryExecute = async (job: PrintJobLog) => {
    setRetryingId(job.id);
    await onRetryJob(job);
    setRetryingId(null);
  };

  const triggerMockSpool = () => {
    if (onAddSimulatedJob) {
      const templates = [
        { name: "DHL Express Ground Shipping", type: "shipping", printer: "Main Gate ZT411 (ZPL)" },
        { name: "A4 Product Label - Retail SKU", type: "product", printer: "Lab Desktop Zebra (EPL)" },
        { name: "Ocean Pallet Route Consignment", type: "pallet", printer: "ZT411 Heavy Pallet (ZPL)" }
      ];
      const randomT = templates[Math.floor(Math.random() * templates.length)];
      onAddSimulatedJob(randomT.name, randomT.type, randomT.printer);
    }
  };

  return (
    <div className="space-y-6" id="print-queue-panel">
      
      {/* Header and Queue Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <span className="text-[10px] bg-slate-900 text-slate-100 border border-slate-800 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
            Real-Time Monitor
          </span>
          <h1 className="text-xl font-bold font-sans text-slate-900 mt-1 flex items-center space-x-2">
            <Printer className="h-5 w-5 text-indigo-600" />
            <span>Thermal SPOOL Print Queue</span>
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            View, inspect, and diagnose recent barcode labels and shipping consignment documents dispatched to thermal printers.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {onAddSimulatedJob && (
            <button
              onClick={triggerMockSpool}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold py-2 px-3.5 border border-indigo-200 rounded-lg transition flex items-center space-x-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <span>Simulate Print Job</span>
            </button>
          )}

          <button
            onClick={onClearQueue}
            disabled={printQueue.length === 0}
            className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold py-2 px-3.5 border border-slate-200 rounded-lg transition flex items-center space-x-1.5 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5 text-slate-400" />
            <span>Clear Queue History</span>
          </button>
        </div>
      </div>

      {/* KPI Stats deck */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        
        {/* Total */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">All Jobs</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-slate-900">{totalCount}</span>
            <span className="text-[10px] text-slate-400 font-semibold">Total</span>
          </div>
          <div className="w-full bg-slate-100 h-1 mt-2.5 rounded-full overflow-hidden">
            <div className="bg-slate-400 h-full" style={{ width: totalCount > 0 ? "100%" : "0%" }}></div>
          </div>
        </div>

        {/* Queued */}
        <div className={`bg-white border border-slate-200 p-4 rounded-xl shadow-xs transition-colors ${queuedCount > 0 ? 'bg-blue-50/25 border-blue-200' : ''}`}>
          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Queued</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className={`text-xl font-extrabold ${queuedCount > 0 ? 'text-blue-600' : 'text-slate-900'}`}>{queuedCount}</span>
            {queuedCount > 0 && <span className="animate-pulse flex h-2 w-2 rounded-full bg-blue-500"></span>}
          </div>
          <div className="w-full bg-slate-100 h-1 mt-2.5 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: totalCount > 0 ? `${(queuedCount / totalCount) * 100}%` : "0%" }}></div>
          </div>
        </div>

        {/* Printing */}
        <div className={`bg-white border border-slate-200 p-4 rounded-xl shadow-xs transition-colors ${printingCount > 0 ? 'bg-amber-50/25 border-amber-200' : ''}`}>
          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Printing</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className={`text-xl font-extrabold ${printingCount > 0 ? 'text-amber-600 animate-pulse' : 'text-slate-900'}`}>{printingCount}</span>
            {printingCount > 0 && <span className="animate-spin flex h-3.5 w-3.5 text-amber-500"><RefreshCw className="h-3 w-3" /></span>}
          </div>
          <div className="w-full bg-slate-100 h-1 mt-2.5 rounded-full overflow-hidden">
            <div className="bg-amber-500 h-full transition-all duration-300" style={{ width: totalCount > 0 ? `${(printingCount / totalCount) * 100}%` : "0%" }}></div>
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Completed</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-emerald-600">{completedCount}</span>
            <span className="text-[10px] text-slate-400 font-semibold">Success</span>
          </div>
          <div className="w-full bg-slate-100 h-1 mt-2.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: totalCount > 0 ? `${(completedCount / totalCount) * 100}%` : "0%" }}></div>
          </div>
        </div>

        {/* Failed */}
        <div className={`bg-white border border-slate-200 p-4 rounded-xl shadow-xs transition-colors ${failedCount > 0 ? 'bg-red-50/20 border-red-200' : ''}`}>
          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Failed</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className={`text-xl font-extrabold ${failedCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>{failedCount}</span>
            <span className="text-[10px] text-slate-400 font-semibold">Error Logs</span>
          </div>
          <div className="w-full bg-slate-100 h-1 mt-2.5 rounded-full overflow-hidden">
            <div className="bg-rose-500 h-full transition-all duration-300" style={{ width: totalCount > 0 ? `${(failedCount / totalCount) * 100}%` : "0%" }}></div>
          </div>
        </div>

      </div>

      {/* Filter and search bar controls */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-1 w-full md:w-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${statusFilter === 'all' ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'}`}
          >
            All Logs ({totalCount})
          </button>
          
          <button
            onClick={() => setStatusFilter('queued')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition flex items-center space-x-1 ${statusFilter === 'queued' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-slate-600 border-slate-200'}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-0.5" />
            <span>Queued ({queuedCount})</span>
          </button>

          <button
            onClick={() => setStatusFilter('printing')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition flex items-center space-x-1 ${statusFilter === 'printing' ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'bg-slate-50 hover:bg-amber-50 hover:text-amber-700 text-slate-600 border-slate-200'}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-0.5 animate-pulse" />
            <span>Printing ({printingCount})</span>
          </button>

          <button
            onClick={() => setStatusFilter('completed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition flex items-center space-x-1 ${statusFilter === 'completed' ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 border-slate-200'}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-0.5" />
            <span>Completed ({completedCount})</span>
          </button>

          <button
            onClick={() => setStatusFilter('failed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition flex items-center space-x-1 ${statusFilter === 'failed' ? 'bg-rose-600 text-white border-rose-600 shadow-sm' : 'bg-slate-50 hover:bg-rose-50 hover:text-rose-700 text-slate-600 border-slate-200'}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-0.5" />
            <span>Failed ({failedCount})</span>
          </button>
        </div>

        {/* Search Input Box */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by ID, Template, Printer, Variable..."
            className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-lg pl-9 pr-4 py-2 text-xs focus:ring-2 focus:ring-indigo-500 font-medium text-slate-800"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Print Jobs spool logs list */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm divide-y divide-slate-100">
        
        {filteredQueue.length === 0 ? (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <Printer className="h-12 w-12 text-slate-200 mx-auto animate-pulse" />
            <div className="space-y-1">
              <h3 className="font-bold text-slate-600 text-sm">No Recent Print Jobs Located</h3>
              <p className="text-xs max-w-md mx-auto text-slate-400">
                {searchTerm || statusFilter !== 'all' 
                  ? "Adjust search keywords or status filters to discover hidden spool logs." 
                  : "No labels or manifests have been transmitted yet in this session. Spawn simulated jobs or trigger test prints!"}
              </p>
            </div>
            {searchTerm || statusFilter !== 'all' ? (
              <button
                onClick={() => { setSearchTerm(""); setStatusFilter('all'); }}
                className="bg-slate-100 text-slate-600 text-xs px-3.5 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-200 transition font-semibold"
              >
                Clear Active Filters
              </button>
            ) : onAddSimulatedJob ? (
              <button
                onClick={triggerMockSpool}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-4 py-2 rounded-lg transition font-bold shadow-xs inline-flex items-center space-x-1.5"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Simulate 1st Thermal Print Job</span>
              </button>
            ) : null}
          </div>
        ) : (
          filteredQueue.map((job) => {
            const isExpanded = expandedJobId === job.id;
            return (
              <div 
                key={job.id} 
                className={`transition-colors duration-150 ${isExpanded ? 'bg-slate-50/60' : 'hover:bg-slate-50/20'}`}
              >
                
                {/* Job Summary Row */}
                <div 
                  onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                  className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer select-none"
                >
                  
                  {/* Job ID & Icon */}
                  <div className="flex items-center space-x-3.5 min-w-0 flex-1">
                    <div className={`p-2.5 rounded-lg border flex-shrink-0 ${
                      job.status === 'completed' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                      job.status === 'failed' ? 'bg-rose-50 border-rose-100 text-rose-500' :
                      job.status === 'printing' ? 'bg-amber-50 border-amber-100 text-amber-500 animate-pulse' :
                      'bg-blue-50 border-blue-100 text-blue-500'
                    }`}>
                      <Printer className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-xs text-slate-900">{job.id}</span>
                        <span className="text-[10px] text-slate-400 font-medium">•</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(job.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                      
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-extrabold text-slate-800 truncate">{job.templateName}</span>
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-1.5 rounded">
                          {job.templateType}
                        </span>
                        <span className="text-slate-300 font-semibold">→</span>
                        <span className="font-medium text-slate-600 font-mono text-[11px]">{job.printerName}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Badges and Expand triggers */}
                  <div className="flex items-center space-x-4 ml-12 sm:ml-0 flex-shrink-0">
                    
                    {/* Status Pill */}
                    <div>
                      {job.status === 'completed' && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <CheckCircle className="h-3 w-3" />
                          <span>Spool Success</span>
                        </span>
                      )}
                      {job.status === 'failed' && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                          <XCircle className="h-3 w-3" />
                          <span>Hardware Error</span>
                        </span>
                      )}
                      {job.status === 'printing' && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full animate-pulse">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          <span>Spooling Port...</span>
                        </span>
                      )}
                      {job.status === 'queued' && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                          <Clock className="h-3 w-3" />
                          <span>Queued</span>
                        </span>
                      )}
                    </div>

                    <div className="text-slate-400">
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>

                  </div>

                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="px-6 pb-5 pt-1 border-t border-slate-100/80 bg-slate-50/50 space-y-4 text-xs animate-fade-in">
                    
                    {/* Diagnostic error box if failed */}
                    {job.status === 'failed' && (
                      <div className="bg-rose-50 border border-rose-200/80 rounded-xl p-4 flex items-start space-x-2.5 text-rose-950 font-sans leading-relaxed">
                        <AlertCircle className="h-4 w-4 text-rose-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="block font-bold text-rose-900 text-xs uppercase tracking-wide">Spooler Socket IO Fault:</span>
                          <span className="text-[11px] font-mono font-medium block mt-1">{job.errorMessage || "Unknown transmission interrupt during hardware ACK."}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRetryExecute(job);
                            }}
                            disabled={retryingId === job.id}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] px-3 py-1 rounded shadow-xs mt-3.5 transition flex items-center space-x-1 disabled:opacity-50"
                          >
                            <RefreshCw className={`h-3 w-3 ${retryingId === job.id ? 'animate-spin' : ''}`} />
                            <span>Retry Printing Transmission</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Metadata specs row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      {/* Configuration Settings */}
                      <div className="bg-white border border-slate-200/80 p-3.5 rounded-xl space-y-2">
                        <span className="font-bold text-slate-500 text-[9px] uppercase block tracking-wider border-b border-slate-50 pb-1.5 flex items-center space-x-1">
                          <Settings className="h-3 w-3 text-slate-400" />
                          <span>Calibrations Used</span>
                        </span>
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>
                            <span className="text-slate-400 block text-[9px]">Copies Count:</span>
                            <span className="font-bold text-slate-800">{job.copies} copy</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[9px]">Transmission Port:</span>
                            <span className="font-mono font-bold text-slate-800">9100 / COM</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[9px]">Print Quality:</span>
                            <span className="font-bold text-slate-800">203 DPI</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[9px]">Timestamp Info:</span>
                            <span className="font-bold text-slate-800">{new Date(job.timestamp).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Bound variables */}
                      <div className="bg-white border border-slate-200/80 p-3.5 rounded-xl space-y-2 sm:col-span-2">
                        <span className="font-bold text-slate-500 text-[9px] uppercase block tracking-wider border-b border-slate-50 pb-1.5 flex items-center space-x-1">
                          <Sliders className="h-3 w-3 text-slate-400" />
                          <span>XML Variable Map (Parsed Field bindings)</span>
                        </span>
                        
                        {Object.keys(job.variables).length === 0 ? (
                          <span className="text-slate-400 text-[10px] italic block pt-1">No bound dynamic placeholder fields.</span>
                        ) : (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-0.5">
                            {Object.entries(job.variables).map(([key, val]) => (
                              <div key={key} className="bg-slate-50/60 border border-slate-200/50 p-1.5 rounded-lg">
                                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-tight truncate">
                                  {key.replace(/_/g, " ")}
                                </span>
                                <span className="font-bold text-slate-700 text-[10px] truncate block font-mono">
                                  {val || <span className="text-slate-300 italic">None</span>}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Code block preview */}
                    {job.rawCode && (
                      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                        <div className="bg-slate-900 text-slate-200 px-4 py-2 text-[10px] font-mono flex items-center justify-between">
                          <span className="text-indigo-400 font-bold uppercase tracking-wider flex items-center space-x-1">
                            <Info className="h-3 w-3" />
                            <span>Spool Binary Stream Buffer ({job.rawCode.split('\n').length} Vectors)</span>
                          </span>

                          <button
                            onClick={() => handleCopyCode(job.id, job.rawCode)}
                            className="bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 text-slate-300 font-semibold px-2 py-0.8 rounded text-[9px] flex items-center space-x-1 transition"
                          >
                            {copiedId === job.id ? (
                              <>
                                <CheckCircle className="h-3 w-3 text-emerald-400" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy Stream</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="bg-slate-950 text-slate-400 font-mono text-[10px] p-4 h-32 overflow-y-auto whitespace-pre leading-normal border-t border-slate-900">
                          {job.rawCode}
                        </pre>
                      </div>
                    )}

                    {/* Operational footer if completed/successful */}
                    {job.status === 'completed' && (
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleRetryExecute(job)}
                          disabled={retryingId === job.id}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg shadow-xs transition flex items-center space-x-1 disabled:opacity-50"
                        >
                          <RefreshCw className={`h-3 w-3 ${retryingId === job.id ? 'animate-spin' : ''}`} />
                          <span>Reprint Label Job</span>
                        </button>
                      </div>
                    )}

                  </div>
                )}

              </div>
            );
          })
        )}

      </div>

    </div>
  );
}
