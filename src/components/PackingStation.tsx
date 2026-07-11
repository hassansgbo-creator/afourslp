/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { Order, SKU, LabelTemplate, PrinterProfile } from "../types.js";
import { 
  Scan, 
  Check, 
  X, 
  AlertOctagon, 
  Printer, 
  CheckCircle, 
  Loader2, 
  HelpCircle,
  Award,
  Lock,
  Play,
  Copy,
  CheckSquare,
  Square,
  Sliders,
  Settings,
  Layers
} from "lucide-react";

interface PackingStationProps {
  orders: Order[];
  skus: SKU[];
  templates?: LabelTemplate[];
  printers?: PrinterProfile[];
  onUpdateOrder: (orderId: string, updatedFields: Partial<Order>) => Promise<void>;
  onAutoPrintLabel: (order: Order) => void;
  onExecutePrintJob?: (params: {
    templateId: string;
    printerId: string;
    variables: Record<string, string>;
    copies: number;
    speed?: number;
    darkness?: number;
  }) => Promise<{ success: boolean; error?: string; rawCode?: string }>;
}

export default function PackingStation({
  orders,
  skus,
  templates = [],
  printers = [],
  onUpdateOrder,
  onAutoPrintLabel,
  onExecutePrintJob
}: PackingStationProps) {
  const [activePackingOrder, setActivePackingOrder] = useState<Order | null>(null);
  
  // Barcode entry simulation
  const [scanInput, setScanInput] = useState<string>("");
  const [discrepancy, setDiscrepancy] = useState<string | null>(null);
  const [scanSuccessMessage, setScanSuccessMessage] = useState<string | null>(null);
  
  // Local checklist tracking for picking & packing
  const [checklist, setChecklist] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Bulk Operations State
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [bulkPrinting, setBulkPrinting] = useState<boolean>(false);
  const [bulkPrintLogs, setBulkPrintLogs] = useState<{ orderId: string; status: 'pending' | 'success' | 'error'; message?: string; rawCode?: string }[]>([]);
  const [bulkProgress, setBulkProgress] = useState<number>(0);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [selectedPrinterId, setSelectedPrinterId] = useState<string>("");
  const [bulkSpeed, setBulkSpeed] = useState<number>(6);
  const [bulkDarkness, setBulkDarkness] = useState<number>(15);
  const [bulkMarkAsPacked, setBulkMarkAsPacked] = useState<boolean>(true);

  // Set default bulk template and printer
  useEffect(() => {
    if (templates && templates.length > 0 && !selectedTemplateId) {
      const shipTemp = templates.find(t => t.type === "shipping") || templates[0];
      if (shipTemp) setSelectedTemplateId(shipTemp.id);
    }
  }, [templates, selectedTemplateId]);

  useEffect(() => {
    if (printers && printers.length > 0 && !selectedPrinterId) {
      const defaultPrn = printers.find(p => p.status === "online") || printers[0];
      if (defaultPrn) setSelectedPrinterId(defaultPrn.id);
    }
  }, [printers, selectedPrinterId]);

  // Execute bulk print job sequential routine
  const handleBulkPrintExecute = async () => {
    if (selectedOrderIds.length === 0) return;
    setBulkPrinting(true);
    setBulkProgress(0);
    
    // Initialize log array
    const initialLogs = selectedOrderIds.map(id => ({
      orderId: id,
      status: 'pending' as const,
      message: "Queued for printing..."
    }));
    setBulkPrintLogs(initialLogs);

    for (let i = 0; i < selectedOrderIds.length; i++) {
      const orderId = selectedOrderIds[i];
      const orderObj = orders.find(o => o.id === orderId);
      
      if (!orderObj) {
        setBulkPrintLogs(prev => prev.map(l => l.orderId === orderId ? { ...l, status: 'error', message: 'Order reference lost' } : l));
        continue;
      }

      try {
        let trackingNo = orderObj.trackingNumber || `TRK-DHL-${Math.floor(100000 + Math.random() * 900000)}`;
        let carrierName = orderObj.carrier || "DHL Express";
        let serviceName = orderObj.shippingService || "DHL Standard Ground";

        // 1. Mark as packed if toggle is checked
        if (bulkMarkAsPacked) {
          const fullyPackedItems = orderObj.items.map(it => ({
            ...it,
            pickedQty: it.quantity,
            packedQty: it.quantity
          }));

          await onUpdateOrder(orderId, {
            status: "Packed",
            items: fullyPackedItems,
            trackingNumber: trackingNo,
            carrier: carrierName,
            shippingService: serviceName
          });
        }

        // 2. Build variables map for label template elements
        const vars: Record<string, string> = {};
        const selectedTemplate = templates?.find(t => t.id === selectedTemplateId) || templates?.[0];
        if (selectedTemplate) {
          selectedTemplate.elements.forEach((el) => {
            if (el.variableBinding) {
              let val = el.content.replace(/[{}]/g, "");
              if (el.variableBinding === "customer_name") val = orderObj.customerName;
              if (el.variableBinding === "order_id") val = orderObj.id;
              if (el.variableBinding === "tracking_no") val = trackingNo;
              if (el.variableBinding === "carrier_name") val = carrierName;
              if (el.variableBinding === "service_name") val = serviceName;
              if (el.variableBinding === "weight_kg") val = orderObj.weightKg?.toString() || "1.2";
              if (el.variableBinding === "date_now") val = new Date().toLocaleDateString();
              vars[el.variableBinding] = val;
            }
          });
        }

        // 3. Trigger printing API call
        const printRes = await fetch("/api/print-job", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: selectedTemplateId,
            printerId: selectedPrinterId,
            variables: vars,
            copies: 1,
            sets: 1,
            speed: bulkSpeed,
            darkness: bulkDarkness
          })
        });

        const printData = await printRes.json();
        
        if (printData.success) {
          setBulkPrintLogs(prev => prev.map(l => l.orderId === orderId ? { 
            ...l, 
            status: 'success', 
            message: `Vector binary built successfully. Sent to spooler address.`,
            rawCode: printData.rawCode 
          } : l));
        } else {
          setBulkPrintLogs(prev => prev.map(l => l.orderId === orderId ? { 
            ...l, 
            status: 'error', 
            message: `Print error: ${printData.error || "Unknown response"}` 
          } : l));
        }
      } catch (err) {
        console.error(err);
        setBulkPrintLogs(prev => prev.map(l => l.orderId === orderId ? { 
          ...l, 
          status: 'error', 
          message: `Network transmission failure during socket write.` 
        } : l));
      }

      // Update progress
      const nextProgress = Math.round(((i + 1) / selectedOrderIds.length) * 100);
      setBulkProgress(nextProgress);

      // Brief delay to simulate hardware spooling rhythm
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    setBulkPrinting(false);
  };

  // Filter orders that are ready to pick or pack (Allocated or Pending)
  const pickableOrders = orders.filter(o => o.status === "Allocated" || o.status === "Pending");

  // Load order items into checklist state
  useEffect(() => {
    if (activePackingOrder) {
      setChecklist(
        activePackingOrder.items.map(it => ({
          ...it,
          packedQty: it.packedQty || 0,
          pickedQty: it.pickedQty || 0
        }))
      );
      setDiscrepancy(null);
      setScanSuccessMessage(null);
    } else if (pickableOrders.length > 0) {
      setActivePackingOrder(pickableOrders[0]);
    } else {
      setActivePackingOrder(null);
    }
  }, [activePackingOrder, orders]);

  // Simulate a barcode scan event
  const handleBarcodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!scanInput || !activePackingOrder) return;

    setDiscrepancy(null);
    setScanSuccessMessage(null);

    // Look up product by barcode
    const scannedProduct = skus.find(s => s.barcode === scanInput);
    if (!scannedProduct) {
      setDiscrepancy(`SKU NOT FOUND: Barcode "${scanInput}" does not match any registered master SKU record.`);
      setScanInput("");
      return;
    }

    // Look up if scanned item is on the active order checklist
    const checklistIndex = checklist.findIndex(item => item.sku === scannedProduct.id);
    
    if (checklistIndex === -1) {
      setDiscrepancy(`PACKING ERROR: Scanned "${scannedProduct.name}" (${scannedProduct.id}), which is NOT requested in Order ${activePackingOrder.id}! DO NOT PACK.`);
    } else {
      const item = checklist[checklistIndex];
      if (item.packedQty >= item.quantity) {
        setDiscrepancy(`OVERPACK EXCEPTION: Already packed correct allocation (${item.quantity} units) of "${scannedProduct.name}". Overpack prevented.`);
      } else {
        const updated = [...checklist];
        updated[checklistIndex] = {
          ...item,
          pickedQty: item.pickedQty < item.quantity ? item.pickedQty + 1 : item.pickedQty,
          packedQty: item.packedQty + 1
        };
        setChecklist(updated);
        setScanSuccessMessage(`VERIFIED: Scanned 1x ${scannedProduct.name} to Packing Box.`);
      }
    }
    setScanInput("");
  };

  // Trigger quick click pick all (convenience simulation for fast testing)
  const handleSimulateFullPick = () => {
    if (!activePackingOrder) return;
    setChecklist(
      checklist.map(item => ({
        ...item,
        pickedQty: item.quantity,
        packedQty: item.quantity
      }))
    );
    setScanSuccessMessage("SIMULATED: All package checklists successfully verified via manual bypass.");
    setDiscrepancy(null);
  };

  // Seal box, save state, and trigger automatic label printing
  const handleConfirmSealBox = async () => {
    if (!activePackingOrder) return;

    // Check if everything is fully packed
    const fullyPacked = checklist.every(it => it.packedQty === it.quantity);
    if (!fullyPacked) {
      if (!confirm("Caution: Not all items are marked as packed. Confirm packing bypass and finalize container seal?")) {
        return;
      }
    }

    setSubmitting(true);
    try {
      // 1. Update order items packed qty and mark status as Packed
      await onUpdateOrder(activePackingOrder.id, {
        status: "Packed",
        items: checklist,
        trackingNumber: activePackingOrder.trackingNumber || `TRK-DHL-${Math.floor(100000 + Math.random() * 900000)}`,
        carrier: activePackingOrder.carrier || "DHL Express",
        shippingService: activePackingOrder.shippingService || "DHL Standard Ground"
      });

      // 2. Trigger automatic NiceLabel standard print form
      // Send a brief notification and pop the print dialog
      onAutoPrintLabel({
        ...activePackingOrder,
        status: "Packed",
        trackingNumber: activePackingOrder.trackingNumber || `TRK-DHL-${Math.floor(100000 + Math.random() * 900000)}`,
        carrier: activePackingOrder.carrier || "DHL Express",
        shippingService: activePackingOrder.shippingService || "DHL Standard Ground"
      });

      // 3. Select next active pick order
      const remaining = pickableOrders.filter(o => o.id !== activePackingOrder.id);
      if (remaining.length > 0) {
        setActivePackingOrder(remaining[0]);
      } else {
        setActivePackingOrder(null);
      }
      
      setScanSuccessMessage("Success! Box sealed and thermal shipping label auto-transmitted.");
    } catch (e) {
      console.error(e);
      alert("Error saving packed state.");
    } finally {
      setSubmitting(false);
    }
  };

  // Helper to get total counts
  const totalItemsCount = checklist.reduce((acc, i) => acc + i.quantity, 0);
  const totalPackedCount = checklist.reduce((acc, i) => acc + i.packedQty, 0);
  const orderFullyPacked = checklist.length > 0 && checklist.every(it => it.packedQty === it.quantity);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 text-slate-800" id="packing-station-view">
      
      {/* Left Column: Orders Queue Selector (4 Columns) */}
      <div className="xl:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[75vh]">
        <div className="bg-slate-900 p-4 text-white">
          <h2 className="font-sans font-bold text-sm tracking-tight flex items-center space-x-1.5">
            <Lock className="h-4 w-4 text-emerald-400" />
            <span>Fulfillment Packing Queue</span>
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5">Select allocated consignments to open scan validation or batch-print labels.</p>
        </div>

        {/* Bulk select master controller */}
        {pickableOrders.length > 0 && (
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="select-all-orders"
                checked={pickableOrders.length > 0 && selectedOrderIds.length === pickableOrders.length}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedOrderIds(pickableOrders.map(o => o.id));
                  } else {
                    setSelectedOrderIds([]);
                  }
                }}
                className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
              />
              <label htmlFor="select-all-orders" className="text-slate-700 font-bold cursor-pointer select-none">
                Select All ({pickableOrders.length})
              </label>
            </div>
            {selectedOrderIds.length > 0 && (
              <button
                onClick={() => setSelectedOrderIds([])}
                className="text-indigo-600 hover:text-indigo-800 font-extrabold text-[10px] uppercase tracking-wider transition"
              >
                Clear Selection ({selectedOrderIds.length})
              </button>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1.5">
          {pickableOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs px-4">
              <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
              <span className="font-bold block text-slate-600">Fulfillment Zero-Inbox!</span>
              All active orders have been packed, sealed, and dispatched.
            </div>
          ) : (
            pickableOrders.map((o) => {
              const isSelected = selectedOrderIds.includes(o.id);
              const isActive = activePackingOrder?.id === o.id;
              return (
                <div
                  key={o.id}
                  onClick={() => setActivePackingOrder(o)}
                  className={`p-3 rounded-lg border cursor-pointer transition flex items-center justify-between gap-3 ${
                    isActive 
                      ? "bg-indigo-50 border-indigo-300 text-indigo-900" 
                      : isSelected 
                        ? "bg-slate-50 border-slate-300 text-slate-900" 
                        : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center space-x-3 flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedOrderIds(prev => [...prev, o.id]);
                        } else {
                          setSelectedOrderIds(prev => prev.filter(id => id !== o.id));
                        }
                      }}
                      className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setActivePackingOrder(o)}>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold font-mono text-xs text-slate-900">{o.id}</span>
                        <span className="text-[9px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.2 rounded-full uppercase">{o.status}</span>
                      </div>
                      <span className="text-xs font-semibold text-slate-700 block mt-1 truncate">{o.customerName}</span>
                      <span className="text-[9px] text-slate-400 block">SLA Limit: {o.slaLimitHours} hours</span>
                    </div>
                  </div>
                  
                  <div className="text-right flex flex-col items-end flex-shrink-0" onClick={() => setActivePackingOrder(o)}>
                    <span className="text-xs font-bold text-slate-800">{o.items.reduce((acc, i) => acc + i.quantity, 0)} Items</span>
                    <span className="text-[9px] text-slate-400 font-mono mt-0.5">Zone: DHAKA</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Bulk Print Dashboard OR Single Validation Station */}
      <div className="xl:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 flex flex-col justify-between">
        {selectedOrderIds.length > 0 ? (
          <div className="space-y-6 animate-fade-in">
            {/* Station Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 gap-4">
              <div>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Bulk Operations Manager
                </span>
                <h1 className="text-xl font-bold font-sans text-slate-900 mt-1 flex items-center space-x-2">
                  <Printer className="h-5 w-5 text-indigo-600" />
                  <span>Bulk Thermal Print Suite</span>
                </h1>
                <p className="text-slate-400 text-xs mt-0.5">
                  Batch queue: <span className="font-semibold text-indigo-600">{selectedOrderIds.length} orders loaded</span>. Auto-formatting vector command logs.
                </p>
              </div>

              <button
                onClick={() => setSelectedOrderIds([])}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2 px-3 border border-slate-300 rounded-lg transition"
              >
                Exit Bulk Mode
              </button>
            </div>

            {/* Quick KPI stats row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-xl">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Selected Batches</span>
                <span className="text-xl font-extrabold text-slate-900 mt-1 block">{selectedOrderIds.length} Consignments</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-xl">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Est. Label Count</span>
                <span className="text-xl font-extrabold text-slate-900 mt-1 block">
                  {selectedOrderIds.length} Labels <span className="text-xs text-slate-400 font-medium">(1x/pkg)</span>
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-xl">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Total Cubic Weight</span>
                <span className="text-xl font-extrabold text-slate-900 mt-1 block">
                  {orders
                    .filter(o => selectedOrderIds.includes(o.id))
                    .reduce((acc, o) => acc + (o.weightKg || 0), 0)
                    .toFixed(2)}{" "}
                  kg
                </span>
              </div>
            </div>

            {/* Configuration Settings */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center space-x-1.5 border-b border-slate-200/60 pb-2">
                <Settings className="h-4 w-4 text-indigo-500" />
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Bulk Thermal & Media Config</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Designated Shipping Template</label>
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                    disabled={bulkPrinting}
                  >
                    {templates?.filter(t => t.type === "shipping").map(t => (
                      <option key={t.id} value={t.id}>{t.name} (Shipping Template - {t.widthMm}x{t.heightMm}mm)</option>
                    ))}
                    {templates?.filter(t => t.type !== "shipping").map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.type.toUpperCase()} - {t.widthMm}x{t.heightMm}mm)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Target Spooled Thermal Printer</label>
                  <select
                    value={selectedPrinterId}
                    onChange={(e) => setSelectedPrinterId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                    disabled={bulkPrinting}
                  >
                    {printers?.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.protocol} • {p.address})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Advanced speeds/darkness overrides */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Print Speed (IPS)</label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={bulkSpeed}
                    onChange={(e) => setBulkSpeed(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                    disabled={bulkPrinting}
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                    <span>1 IPS (Slow)</span>
                    <span className="font-bold text-indigo-600">{bulkSpeed} IPS</span>
                    <span>10 IPS (Fast)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Heat Darkness (Energy)</label>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={bulkDarkness}
                    onChange={(e) => setBulkDarkness(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                    disabled={bulkPrinting}
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                    <span>1 (Light)</span>
                    <span className="font-bold text-indigo-600">{bulkDarkness} Heat</span>
                    <span>30 (Dark)</span>
                  </div>
                </div>

                <div className="flex items-center justify-start md:justify-center pt-2">
                  <label className="flex items-center space-x-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={bulkMarkAsPacked}
                      onChange={(e) => setBulkMarkAsPacked(e.target.checked)}
                      className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                      disabled={bulkPrinting}
                    />
                    <span className="text-[10px] font-bold text-slate-600 uppercase">
                      Auto-transition statuses to "Packed"
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Bulk execution and progress log */}
            {(bulkPrinting || bulkPrintLogs.length > 0) ? (
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                {/* Progress bar */}
                <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <Loader2 className={`h-4 w-4 text-indigo-400 ${bulkProgress < 100 ? "animate-spin" : ""}`} />
                    <span className="text-xs font-bold font-mono">
                      {bulkProgress < 100 ? `Spooling Queue: ${bulkProgress}% Completed` : "Batch Transmission Dispatched Successfully!"}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold bg-indigo-600/60 border border-indigo-400/30 px-2 py-0.5 rounded">
                    {bulkPrintLogs.filter(l => l.status === 'success').length} / {selectedOrderIds.length} Spooled
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800">
                  <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${bulkProgress}%` }}></div>
                </div>

                {/* Micro-terminal print spool logs */}
                <div className="bg-slate-950 text-slate-300 font-mono text-[10px] p-4 h-48 overflow-y-auto space-y-2.5 leading-normal">
                  <p className="text-slate-500">// INITIALIZING BATCH SCRIPT TRANSMISSION ON PORT 9100...</p>
                  {bulkPrintLogs.map((log, idx) => (
                    <div key={idx} className="border-b border-slate-900 pb-2">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-bold">
                          [{idx + 1}] Order: <span className="text-indigo-400">{log.orderId}</span>
                        </span>
                        {log.status === 'pending' ? (
                          <span className="text-yellow-400 uppercase text-[9px] animate-pulse">● Spooling</span>
                        ) : log.status === 'success' ? (
                          <span className="text-emerald-400 uppercase text-[9px] font-bold font-sans">✓ Success</span>
                        ) : (
                          <span className="text-rose-500 uppercase text-[9px] font-bold font-sans">✗ Failed</span>
                        )}
                      </div>
                      <p className="text-slate-500 text-[9px] mt-0.5">{log.message}</p>
                      {log.rawCode && (
                        <details className="mt-1">
                          <summary className="text-[9px] text-indigo-300/80 cursor-pointer select-none hover:text-indigo-200">
                            View Compiled vector stream ({log.rawCode.split('\n').length} lines)
                          </summary>
                          <pre className="bg-slate-900 p-2 rounded text-[9px] text-slate-400 mt-1 overflow-x-auto whitespace-pre">
                            {log.rawCode}
                          </pre>
                        </details>
                      )}
                    </div>
                  ))}
                  {bulkProgress === 100 && (
                    <div className="text-center text-emerald-400 font-bold border-t border-slate-900 pt-3 flex items-center justify-center space-x-1.5 font-sans text-xs">
                      <CheckCircle className="h-4 w-4" />
                      <span>BATCH TRANSVERSE SUCCESS: ALL {selectedOrderIds.length} THERMAL AIRWAY LABELS DELIVERED.</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-indigo-50/40 border border-indigo-100 p-5 rounded-xl text-center space-y-2">
                <Printer className="h-8 w-8 text-indigo-400 mx-auto" />
                <h4 className="text-xs font-bold text-indigo-900 uppercase">Ready for Hardware Transmission</h4>
                <p className="text-slate-500 text-xs max-w-md mx-auto">
                  Click 'Execute Bulk Print Job' to begin processing labels. Each selected order will be built with its carrier routing variables, compiled into ZPL/EPL commands, and dispatched to the active thermal station.
                </p>
              </div>
            )}

            {/* Bulk Action Footer */}
            <div className="pt-4 border-t border-slate-100 flex justify-between gap-4">
              <button
                onClick={() => setSelectedOrderIds([])}
                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-bold text-slate-700 transition"
                disabled={bulkPrinting}
              >
                Cancel Selection
              </button>

              <button
                onClick={handleBulkPrintExecute}
                disabled={bulkPrinting || selectedOrderIds.length === 0}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-6 py-2.5 rounded-lg shadow-sm transition flex items-center space-x-2 disabled:opacity-50"
              >
                {bulkPrinting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Processing Batch...</span>
                  </>
                ) : (
                  <>
                    <Printer className="h-4 w-4" />
                    <span>Execute Bulk Print Job ({selectedOrderIds.length} Labels)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : activePackingOrder ? (
          <div className="space-y-6">
            
            {/* Station Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 gap-4">
              <div>
                <span className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Active Workstation 03</span>
                <h1 className="text-xl font-bold font-sans text-slate-900 mt-1 flex items-center space-x-1.5">
                  <span>Validate Package Checklist:</span>
                  <span className="text-indigo-600 font-mono">{activePackingOrder.id}</span>
                </h1>
                <p className="text-slate-400 text-xs mt-0.5">Customer: <span className="font-semibold text-slate-600">{activePackingOrder.customerName}</span> | Channel ID: {activePackingOrder.websiteOrderId}</p>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={handleSimulateFullPick}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2 px-3 border border-slate-300 rounded-lg transition"
                >
                  Bypass Scan Check
                </button>
              </div>
            </div>

            {/* Barcode scanner simulator input */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3.5">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1.5">
                <Scan className="h-4 w-4 text-indigo-500" />
                <span>Simulate Laser Hardware Barcode Gun</span>
              </label>
              
              <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Scan SKU barcode (e.g. 194253908124 for iPhone, 097855173361 for mouse)..."
                  className="flex-1 bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 rounded-lg shadow-sm transition"
                >
                  Simulate Trigger Scan
                </button>
              </form>

              {/* Tips for users */}
              <div className="text-[10px] text-slate-400 flex items-center space-x-1">
                <HelpCircle className="h-3.5 w-3.5 text-slate-300" />
                <span>Quick Tip: Copy and paste barcodes from the checklist rows below to test barcode matching!</span>
              </div>
            </div>

            {/* Scanning responses (Toasts / alerts inside panel) */}
            {discrepancy && (
              <div className="bg-red-50 text-red-800 p-4 rounded-xl border border-red-200 flex items-start space-x-2.5">
                <AlertOctagon className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs">
                  <span className="font-bold block mb-0.5">Packing Discrepancy Alert!</span>
                  {discrepancy}
                </div>
              </div>
            )}

            {scanSuccessMessage && (
              <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 flex items-start space-x-2.5">
                <CheckCircle className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs font-medium">
                  {scanSuccessMessage}
                </div>
              </div>
            )}

            {/* Checklist items to match */}
            <div className="space-y-3">
              <div className="flex justify-between items-end border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Required Package Items</h3>
                <span className="text-xs font-bold text-slate-600">{totalPackedCount} / {totalItemsCount} Packed</span>
              </div>

              <div className="space-y-3">
                {checklist.map((item) => {
                  const packedAll = item.packedQty === item.quantity;
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border transition flex flex-col sm:flex-row justify-between sm:items-center gap-4 ${packedAll ? "bg-emerald-50/60 border-emerald-300" : "bg-white border-slate-200"}`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded text-[10px] font-bold">{item.sku}</span>
                          <span className="text-[10px] text-slate-400">Bin: {item.binLocation}</span>
                        </div>
                        <span className="font-bold text-slate-800 text-sm block mt-1">{item.name}</span>
                        
                        {/* Show copyable barcode */}
                        {skus.find(s => s.id === item.sku) && (
                          <div className="flex items-center space-x-1.5 mt-1 text-[10px] text-slate-400">
                            <span>Barcode:</span>
                            <span
                              className="font-mono font-bold bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded cursor-pointer transition text-indigo-600"
                              onClick={() => {
                                setScanInput(skus.find(s => s.id === item.sku)?.barcode || "");
                                setScanSuccessMessage("Copied barcode to scanner input! Click 'Simulate Trigger Scan' to scan.");
                              }}
                              title="Click to load this barcode to scanner"
                            >
                              {skus.find(s => s.id === item.sku)?.barcode}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center space-x-6">
                        <div className="text-right">
                          <span className={`text-base font-bold font-mono block ${packedAll ? "text-emerald-700" : "text-slate-900"}`}>
                            {item.packedQty} / {item.quantity}
                          </span>
                          <span className="text-[10px] text-slate-400 block uppercase font-semibold">QTY Verified</span>
                        </div>

                        <div>
                          {packedAll ? (
                            <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-full">
                              <Check className="h-5 w-5 text-emerald-600" />
                            </div>
                          ) : (
                            <div className="bg-slate-100 p-1.5 rounded-full">
                              <Loader2 className="h-5 w-5 text-slate-300 animate-spin" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Confirm Seal button */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleConfirmSealBox}
                disabled={submitting}
                className={`w-full sm:w-auto px-6 py-3 rounded-lg font-bold text-xs shadow-sm transition flex items-center justify-center space-x-2 ${orderFullyPacked ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-slate-100 hover:bg-slate-250 text-slate-700 border border-slate-300"}`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Transmitting Dispatch Seal...</span>
                  </>
                ) : (
                  <>
                    <Award className="h-4 w-4" />
                    <span>Seal Box & Transmit Thermal Airway Label</span>
                  </>
                )}
              </button>
            </div>

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center py-24 text-slate-400">
            <Scan className="h-12 w-12 text-slate-200 mb-3 animate-pulse" />
            <h3 className="font-bold text-slate-600 text-sm">Packing Station Offline</h3>
            <p className="text-xs max-w-sm mt-1">Select an allocated order from the queue sidebar to validate contents, or check multiple orders to print shipping labels in bulk.</p>
          </div>
        )}
      </div>

    </div>
  );
}
