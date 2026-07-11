/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Order, SKU, LabelTemplate, PrinterProfile, RMA, Warehouse, PrintJobLog } from "./types.js";
import Dashboard from "./components/Dashboard.tsx";
import SupplyChain from "./components/SupplyChain.tsx";
import PackingStation from "./components/PackingStation.tsx";
import LabelDesigner from "./components/LabelDesigner.tsx";
import PrinterConfig from "./components/PrinterConfig.tsx";
import ReturnsRMA from "./components/ReturnsRMA.tsx";
import DocumentationTab from "./components/DocumentationTab.tsx";
import NiceLabelPrintForm from "./components/NiceLabelPrintForm.tsx";
import PrintQueue from "./components/PrintQueue.tsx";

import { 
  Activity, 
  ShoppingCart, 
  Scan, 
  FileCode, 
  Printer, 
  RotateCcw, 
  HelpCircle,
  Clock,
  Terminal,
  AlertTriangle,
  FileCheck2,
  CheckCircle2,
  Info
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'supply_chain' | 'packing_station' | 'designer' | 'printers' | 'returns_rma' | 'documentation' | 'print_queue'>('dashboard');
  
  // Database state arrays
  const [orders, setOrders] = useState<Order[]>([]);
  const [skus, setSkus] = useState<SKU[]>([]);
  const [templates, setTemplates] = useState<LabelTemplate[]>([]);
  const [printers, setPrinters] = useState<PrinterProfile[]>([]);
  const [rmas, setRmas] = useState<RMA[]>([]);
  const [warehouses] = useState<Warehouse[]>([
    { id: "WH-01", name: "Dhaka Central Warehouse", code: "DAC-CENTRAL", location: "Tejgaon I/A, Dhaka" },
    { id: "WH-02", name: "Chittagong Port Hub", code: "CGP-PORT", location: "Agrabad C/A, Chittagong" }
  ]);

  // NiceLabel print form dialog triggers
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [activePrintTemplate, setActivePrintTemplate] = useState<LabelTemplate | undefined>(undefined);
  const [printOrderContext, setPrintOrderContext] = useState<Order | undefined>(undefined);
  const [printSkuContext, setPrintSkuContext] = useState<SKU | undefined>(undefined);

  // Stats dashboard reload trigger
  const [statsRefreshTrigger, setStatsRefreshTrigger] = useState<number>(0);

  // Local storage print queue state
  const [printQueue, setPrintQueue] = useState<PrintJobLog[]>(() => {
    try {
      const saved = localStorage.getItem("afour_print_queue");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync printQueue with localStorage
  useEffect(() => {
    localStorage.setItem("afour_print_queue", JSON.stringify(printQueue));
  }, [printQueue]);

  // Central execute print job function
  const handleExecutePrintJob = async (params: {
    templateId: string;
    printerId: string;
    variables: Record<string, string>;
    copies: number;
    speed?: number;
    darkness?: number;
  }): Promise<{ success: boolean; error?: string; rawCode?: string }> => {
    const template = templates.find(t => t.id === params.templateId);
    const printer = printers.find(p => p.id === params.printerId);

    const jobId = `JOB-${Math.floor(100000 + Math.random() * 900000)}`;
    const timestamp = new Date().toISOString();

    const initialJob: PrintJobLog = {
      id: jobId,
      timestamp,
      templateName: template ? template.name : "Adhoc Label Layout",
      templateType: template ? template.type : "custom",
      printerName: printer ? printer.name : "Generic Port Spooler",
      status: 'queued',
      copies: params.copies,
      variables: params.variables
    };

    setPrintQueue(prev => [initialJob, ...prev]);

    // Transmit state transitions: queued -> printing
    await new Promise(resolve => setTimeout(resolve, 300));
    setPrintQueue(prev => prev.map(j => j.id === jobId ? { ...j, status: 'printing' } : j));
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const res = await fetch("/api/print-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: params.templateId,
          printerId: params.printerId,
          variables: params.variables,
          copies: params.copies,
          speed: params.speed,
          darkness: params.darkness
        })
      });

      const data = await res.json();
      if (data.success) {
        setPrintQueue(prev => prev.map(j => j.id === jobId ? { 
          ...j, 
          status: 'completed', 
          rawCode: data.rawCode 
        } : j));
        return { success: true, rawCode: data.rawCode };
      } else {
        const errMsg = data.error || "Thermal hardware spool collision";
        setPrintQueue(prev => prev.map(j => j.id === jobId ? { 
          ...j, 
          status: 'failed', 
          errorMessage: errMsg 
        } : j));
        return { success: false, error: errMsg };
      }
    } catch (e) {
      const errMsg = "Hardware transmission port write timed out";
      setPrintQueue(prev => prev.map(j => j.id === jobId ? { 
        ...j, 
        status: 'failed', 
        errorMessage: errMsg 
      } : j));
      return { success: false, error: errMsg };
    }
  };

  // Clear print queue history
  const handleClearQueue = () => {
    setPrintQueue([]);
    triggerToast('info', "Local storage print spool queue purged.");
  };

  // Retry a printed or failed job
  const handleRetryJob = async (job: PrintJobLog) => {
    const targetTemplate = templates.find(t => t.name === job.templateName) || templates[0];
    const targetPrinter = printers.find(p => p.name === job.printerName) || printers[0];

    await handleExecutePrintJob({
      templateId: targetTemplate?.id || templates[0]?.id || "",
      printerId: targetPrinter?.id || printers[0]?.id || "",
      variables: job.variables,
      copies: job.copies
    });
  };

  // Generate simulated jobs for quick UX demo
  const handleAddSimulatedJob = (name: string, type: string, printer: string) => {
    const jobId = `JOB-${Math.floor(100000 + Math.random() * 900000)}`;
    const timestamp = new Date().toISOString();

    const mockVariables: Record<string, string> = {
      order_id: `ORD-99${Math.floor(1000 + Math.random() * 9000)}`,
      customer_name: ["Abul Kalam", "Anwara Begum", "Ismail Hossain", "Jahanara Alam"][Math.floor(Math.random() * 4)],
      tracking_no: `TRK-ZPL-${Math.floor(100000 + Math.random() * 900000)}`,
      carrier_name: "FedEx Priority Consignment",
      service_name: "Overnight Freight Direct",
      weight_kg: "2.4",
      date_now: new Date().toLocaleDateString()
    };

    const newJob: PrintJobLog = {
      id: jobId,
      timestamp,
      templateName: name,
      templateType: type,
      printerName: printer,
      status: 'queued',
      copies: 1,
      variables: mockVariables
    };

    setPrintQueue(prev => [newJob, ...prev]);

    // Simulate transition
    setTimeout(() => {
      setPrintQueue(prev => prev.map(j => j.id === jobId ? { ...j, status: 'printing' } : j));
      
      setTimeout(() => {
        const success = Math.random() > 0.15;
        if (success) {
          const mockZpl = `^XA\n^LH0,0\n^PR4,4\n^FO50,50^A0N,28,28^FD${name}^FS\n^FO50,90^A0N,20,20^FDCust: ${mockVariables.customer_name}^FS\n^FO50,130^A0N,20,20^FDTrk: ${mockVariables.tracking_no}^FS\n^PQ1,0,1,Y\n^XZ`;
          setPrintQueue(prev => prev.map(j => j.id === jobId ? { ...j, status: 'completed', rawCode: mockZpl } : j));
          triggerToast('success', `Print Job ${jobId} spooled successfully.`);
        } else {
          setPrintQueue(prev => prev.map(j => j.id === jobId ? { 
            ...j, 
            status: 'failed', 
            errorMessage: "Paper out / Ribbon cutter jammed at mechanical carriage." 
          } : j));
          triggerToast('warn', `Print Job ${jobId} failed: Hardware jam.`);
        }
      }, 1500);

    }, 800);
  };
  
  // Global toasts
  const [toast, setToast] = useState<{ type: 'success' | 'info' | 'warn'; message: string } | null>(null);

  // Fetch initial data from Express backend
  const fetchAllData = async () => {
    try {
      const [resOrders, resSkus, resTemplates, resPrinters, resRmas] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/skus"),
        fetch("/api/templates"),
        fetch("/api/printers"),
        fetch("/api/rmas")
      ]);

      const [dataOrders, dataSkus, dataTemplates, dataPrinters, dataRmas] = await Promise.all([
        resOrders.json(),
        resSkus.json(),
        resTemplates.json(),
        resPrinters.json(),
        resRmas.json()
      ]);

      setOrders(dataOrders);
      setSkus(dataSkus);
      setTemplates(dataTemplates);
      setPrinters(dataPrinters);
      setRmas(dataRmas);
    } catch (e) {
      console.error("Failed to sync backend DB", e);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const triggerToast = (type: 'success' | 'info' | 'warn', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Synchronously update order parameters
  const handleUpdateOrder = async (orderId: string, updatedFields: Partial<Order>) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
      const data = await res.json();
      
      setOrders(prev => prev.map(o => o.id === orderId ? data : o));
      setStatsRefreshTrigger(p => p + 1);
      triggerToast('success', `Order ${orderId} successfully updated.`);
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Failed to update order in database.");
    }
  };

  // Add SKU Catalog
  const handleAddSku = async (sku: SKU) => {
    try {
      const res = await fetch("/api/skus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sku)
      });
      const data = await res.json();

      setSkus(prev => {
        const idx = prev.findIndex(s => s.id === sku.id);
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = data;
          return updated;
        }
        return [...prev, data];
      });
      setStatsRefreshTrigger(p => p + 1);
      triggerToast('success', `SKU ${sku.id} Master catalog registered.`);
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Failed to update SKU catalog.");
    }
  };

  // Add label template
  const handleSaveTemplate = async (template: LabelTemplate) => {
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(template)
      });
      const data = await res.json();

      setTemplates(prev => {
        const idx = prev.findIndex(t => t.id === template.id);
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = data;
          return updated;
        }
        return [...prev, data];
      });
      setStatsRefreshTrigger(p => p + 1);
      triggerToast('success', `Template ${data.name} saved (Version ${data.version}).`);
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Failed to compile layout design.");
    }
  };

  // Delete label template
  const handleDeleteTemplate = async (id: string) => {
    try {
      await fetch(`/api/templates/${id}`, { method: "DELETE" });
      setTemplates(prev => prev.filter(t => t.id !== id));
      triggerToast('success', "Template successfully deleted.");
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Failed to delete template.");
    }
  };

  // Add printer profile
  const handleAddPrinter = async (printer: PrinterProfile) => {
    try {
      const res = await fetch("/api/printers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(printer)
      });
      const data = await res.json();

      setPrinters(prev => {
        const idx = prev.findIndex(p => p.id === printer.id);
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = data;
          return updated;
        }
        return [...prev, data];
      });
      setStatsRefreshTrigger(p => p + 1);
      triggerToast('success', `Printer profile ${data.name} registered.`);
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Failed to save printer profile.");
    }
  };

  // Delete printer profile
  const handleDeletePrinter = async (id: string) => {
    try {
      await fetch(`/api/printers/${id}`, { method: "DELETE" });
      setPrinters(prev => prev.filter(p => p.id !== id));
      triggerToast('success', "Printer profile removed.");
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Failed to remove printer profile.");
    }
  };

  // Add RMA
  const handleAddRMA = async (rma: RMA) => {
    try {
      const res = await fetch("/api/rmas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rma)
      });
      const data = await res.json();

      setRmas(prev => [...prev, data]);
      setStatsRefreshTrigger(p => p + 1);
      triggerToast('success', `RMA Return parsed into quarantine.`);
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Failed to log returned item.");
    }
  };

  // Update RMA status
  const handleUpdateRMAStatus = async (id: string, status: 'Restocked' | 'Scrapped') => {
    try {
      const found = rmas.find(r => r.id === id);
      if (!found) return;

      const res = await fetch("/api/rmas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...found, status })
      });
      const data = await res.json();

      setRmas(prev => prev.map(r => r.id === id ? data : r));
      
      // Reload SKUs in case stock was incremented by restocking
      const skuRes = await fetch("/api/skus");
      const skuData = await skuRes.json();
      setSkus(skuData);

      setStatsRefreshTrigger(p => p + 1);
      triggerToast('success', `RMA Return cleared. Action: ${status}`);
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Failed to update disposition status.");
    }
  };

  // Inbound Webhook Simulator Trigger
  const handleSimulateWebhook = async () => {
    try {
      const res = await fetch("/api/simulate-webhook", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setOrders(prev => [data.order, ...prev]);
        setStatsRefreshTrigger(p => p + 1);
        triggerToast('success', `Inbound Webhook Received! New Order ${data.order.id} loaded.`);
      }
    } catch (e) {
      console.error(e);
      triggerToast('warn', "Webhook simulation failed.");
    }
  };

  // Open Smart Print Form Modal with custom context variables
  const handleOpenPrintModal = (template: LabelTemplate, order?: Order, sku?: SKU) => {
    setActivePrintTemplate(template);
    setPrintOrderContext(order);
    setPrintSkuContext(sku);
    setIsPrintModalOpen(true);
  };

  // Automated NiceLabel print trigger from Pack Station
  const handleAutoPrintLabel = (order: Order) => {
    const shippingTemplate = templates.find(t => t.type === "shipping") || templates[0];
    if (shippingTemplate) {
      // Preload with active order context automatically
      handleOpenPrintModal(shippingTemplate, order, undefined);
    } else {
      triggerToast('info', `Order packed. No default shipping templates configured in repository.`);
    }
  };

  const pendingAllocationCount = orders.filter(o => o.status === "Pending").length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="applet-root">
      
      {/* Toast Notification Container */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div className={`px-4 py-3 rounded-lg shadow-xl border flex items-center space-x-2 text-xs font-semibold ${
            toast.type === "success" ? "bg-slate-900 border-slate-800 text-slate-100" :
            toast.type === "warn" ? "bg-red-950 border-red-900 text-red-200" :
            "bg-slate-900 border-slate-800 text-slate-100"
          }`}>
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Global Clean Minimalist Header Banner */}
      <header className="bg-white border-b border-slate-200 text-slate-900 px-6 py-3 flex items-center justify-between shadow-none">
        <div className="flex items-center space-x-3">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 flex items-center justify-center">
            <Terminal className="h-4 w-4 text-indigo-600" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-mono tracking-widest block uppercase font-bold">OPERATIONS CENTER</span>
            <h1 className="text-sm font-extrabold font-sans tracking-tight text-slate-900">AFour SLP System (v2.4.0)</h1>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-xs font-medium text-slate-500">
          <div className="hidden md:flex items-center space-x-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-mono text-slate-600">Timezone: Dhaka UTC+6</span>
          </div>
          <span className="h-4 w-px bg-slate-200 hidden md:inline" />
          <div className="flex items-center space-x-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-[11px] font-semibold">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>SYNC ACTIVE: WH-DAC-MAIN</span>
          </div>
        </div>
      </header>

      {/* Workspace container - Left Sidebar Navigation + Right Work Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Drawer Navigation Panel */}
        <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between border-r border-slate-800 select-none">
          
          {/* Menu Sections */}
          <div className="p-4 space-y-6">
            <div>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-3.5 block mb-2">Live Monitor</span>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${activeTab === 'dashboard' ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2.5 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Activity className="h-4 w-4 text-indigo-400" />
                    <span>Operations Dashboard</span>
                  </div>
                  {pendingAllocationCount > 0 && (
                    <span className="bg-indigo-950/80 border border-indigo-800 text-indigo-300 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                      {pendingAllocationCount}
                    </span>
                  )}
                </button>
              </nav>
            </div>

            <div>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-3.5 block mb-2">Supply Chain domains</span>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('supply_chain')}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition-all ${activeTab === 'supply_chain' ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2.5 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <ShoppingCart className="h-4 w-4 text-indigo-400" />
                  <span>Logistics & SKU Master</span>
                </button>

                <button
                  onClick={() => setActiveTab('packing_station')}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${activeTab === 'packing_station' ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2.5 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Scan className="h-4 w-4 text-indigo-400" />
                    <span>Packing Scan Station</span>
                  </div>
                  {orders.filter(o => o.status === "Allocated").length > 0 && (
                    <span className="bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-[10px] px-1.5 py-0.2 rounded-full font-bold animate-pulse">
                      {orders.filter(o => o.status === "Allocated").length} Ready
                    </span>
                  )}
                </button>
              </nav>
            </div>

            <div>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-3.5 block mb-2">Labels & Printing</span>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('designer')}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition-all ${activeTab === 'designer' ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2.5 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <FileCode className="h-4 w-4 text-indigo-400" />
                  <span>WYSIWYG Template Designer</span>
                </button>

                <button
                  onClick={() => setActiveTab('printers')}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition-all ${activeTab === 'printers' ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2.5 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <Printer className="h-4 w-4 text-indigo-400" />
                  <span>Printer Configuration</span>
                </button>

                <button
                  onClick={() => setActiveTab('print_queue')}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${activeTab === 'print_queue' ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2.5 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Clock className="h-4 w-4 text-indigo-400" />
                    <span>Thermal Print Queue</span>
                  </div>
                  {printQueue.filter(j => j.status === 'queued' || j.status === 'printing').length > 0 && (
                    <span className="bg-amber-950/80 border border-amber-800 text-amber-400 text-[10px] px-1.5 py-0.2 rounded-full font-bold animate-pulse">
                      {printQueue.filter(j => j.status === 'queued' || j.status === 'printing').length} Spooling
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('returns_rma')}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition-all ${activeTab === 'returns_rma' ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2.5 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <RotateCcw className="h-4 w-4 text-indigo-400" />
                  <span>Reverse Logistics (RMA)</span>
                </button>
              </nav>
            </div>

            <div>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-3.5 block mb-2">Architect Docs</span>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('documentation')}
                  className={`w-full text-left py-2 px-3.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition-all ${activeTab === 'documentation' ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2.5 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                  <HelpCircle className="h-4 w-4 text-indigo-400" />
                  <span>Specifications & Scenarios</span>
                </button>
              </nav>
            </div>
          </div>

          {/* User profile footer */}
          <div className="p-4 border-t border-slate-800/60 bg-[#0f172a] text-slate-400 text-xs flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400">
              HG
            </div>
            <div>
              <span className="font-bold text-slate-200 block truncate max-w-[140px]">hassans.gbo@gmail.com</span>
              <span className="text-[10px] text-slate-500 block">Warehouse Director</span>
            </div>
          </div>

        </aside>

        {/* Right workspace core body */}
        <main className="flex-1 p-6 overflow-y-auto bg-slate-50">
          
          {activeTab === 'dashboard' && (
            <Dashboard 
              onSimulateWebhook={handleSimulateWebhook}
              statsRefreshTrigger={statsRefreshTrigger}
            />
          )}

          {activeTab === 'supply_chain' && (
            <SupplyChain
              orders={orders}
              skus={skus}
              warehouses={warehouses}
              onUpdateOrder={handleUpdateOrder}
              onAddSku={handleAddSku}
              onPrintOrderLabel={(order) => {
                const shipTemp = templates.find(t => t.type === "shipping") || templates[0];
                if (shipTemp) handleOpenPrintModal(shipTemp, order, undefined);
              }}
              onPrintSkuLabel={(sku) => {
                const prodTemp = templates.find(t => t.type === "product") || templates[1] || templates[0];
                if (prodTemp) handleOpenPrintModal(prodTemp, undefined, sku);
              }}
            />
          )}

          {activeTab === 'packing_station' && (
            <PackingStation
              orders={orders}
              skus={skus}
              templates={templates}
              printers={printers}
              onUpdateOrder={handleUpdateOrder}
              onAutoPrintLabel={handleAutoPrintLabel}
            />
          )}

          {activeTab === 'designer' && (
            <LabelDesigner
              templates={templates}
              onSaveTemplate={handleSaveTemplate}
              onDeleteTemplate={handleDeleteTemplate}
              onOpenPrintForm={(temp) => handleOpenPrintModal(temp, undefined, undefined)}
            />
          )}

          {activeTab === 'printers' && (
            <PrinterConfig
              printers={printers}
              onAddPrinter={handleAddPrinter}
              onDeletePrinter={handleDeletePrinter}
            />
          )}

          {activeTab === 'returns_rma' && (
            <ReturnsRMA
              rmas={rmas}
              orders={orders}
              skus={skus}
              onAddRMA={handleAddRMA}
              onUpdateRMAStatus={handleUpdateRMAStatus}
            />
          )}

          {activeTab === 'print_queue' && (
            <PrintQueue
              printQueue={printQueue}
              onClearQueue={handleClearQueue}
              onRetryJob={handleRetryJob}
              onAddSimulatedJob={handleAddSimulatedJob}
            />
          )}

          {activeTab === 'documentation' && (
            <DocumentationTab />
          )}

        </main>

      </div>

      {/* NiceLabel Smart Print Modal Overlay */}
      {isPrintModalOpen && activePrintTemplate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-4xl w-full">
            <NiceLabelPrintForm
              initialTemplate={activePrintTemplate}
              templates={templates}
              printers={printers}
              orderContext={printOrderContext}
              skuContext={printSkuContext}
              onExecutePrintJob={handleExecutePrintJob}
              onClose={() => {
                setIsPrintModalOpen(false);
                setPrintOrderContext(undefined);
                setPrintSkuContext(undefined);
              }}
            />
          </div>
        </div>
      )}

    </div>
  );
}
