/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { RMA, Order, SKU } from "../types.js";
import { 
  RotateCcw, 
  PlusCircle, 
  AlertTriangle, 
  CheckCircle, 
  Trash2, 
  ShieldAlert, 
  Info,
  Layers,
  ArchiveRestore
} from "lucide-react";

interface ReturnsRMAProps {
  rmas: RMA[];
  orders: Order[];
  skus: SKU[];
  onAddRMA: (rma: RMA) => Promise<void>;
  onUpdateRMAStatus: (rmaId: string, status: 'Restocked' | 'Scrapped') => Promise<void>;
}

export default function ReturnsRMA({
  rmas,
  orders,
  skus,
  onAddRMA,
  onUpdateRMAStatus
}: ReturnsRMAProps) {
  const [showAddRmaModal, setShowAddRmaModal] = useState<boolean>(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [selectedSku, setSelectedSku] = useState<string>("");
  
  const [newRma, setNewRma] = useState<Partial<RMA>>({
    customerName: "",
    reasonCode: "defective",
    conditionLogging: ""
  });

  // Filter items in selected order for dropdown
  const orderItems = orders.find(o => o.id === selectedOrderId)?.items || [];

  const handleOrderChange = (orderId: string) => {
    setSelectedOrderId(orderId);
    const ord = orders.find(o => o.id === orderId);
    if (ord) {
      setNewRma(prev => ({ ...prev, customerName: ord.customerName }));
      if (ord.items.length > 0) {
        setSelectedSku(ord.items[0].sku);
      }
    }
  };

  const handleCreateRmaSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId || !selectedSku) {
      alert("Please select Order and returned SKU item.");
      return;
    }

    await onAddRMA({
      orderId: selectedOrderId,
      sku: selectedSku,
      customerName: newRma.customerName || "Customer",
      reasonCode: newRma.reasonCode || "defective",
      conditionLogging: newRma.conditionLogging || "Inspected by warehouse operator",
      status: "Quarantined",
      dateCreated: new Date().toISOString()
    } as RMA);

    setShowAddRmaModal(false);
    setSelectedOrderId("");
    setSelectedSku("");
    setNewRma({ customerName: "", reasonCode: "defective", conditionLogging: "" });
  };

  return (
    <div className="space-y-6 text-slate-800" id="returns-rma-panel">
      
      {/* Reverse Logistics header controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div>
          <h1 className="text-lg font-bold font-sans text-slate-900 flex items-center space-x-1.5">
            <RotateCcw className="h-5 w-5 text-indigo-600" />
            <span>Reverse Logistics & Returns (RMA)</span>
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Handle customer product returns, record quality inspections, and assign stock quarantine dispositions.</p>
        </div>

        <button
          onClick={() => setShowAddRmaModal(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center space-x-1.5 transition w-full sm:w-auto justify-center"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Log Returned Item (RMA)</span>
        </button>
      </div>

      {/* Main RMA tracking database table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <th className="p-4">RMA Code</th>
                <th className="p-4">Linked Order</th>
                <th className="p-4">Customer Name</th>
                <th className="p-4">SKU / Item Details</th>
                <th className="p-4">Reason Code</th>
                <th className="p-4">Condition Inspection logs</th>
                <th className="p-4 text-center">Status disposition</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {rmas.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No active product returns registered in system queue.
                  </td>
                </tr>
              ) : (
                rmas.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-bold text-slate-900 font-mono">{r.id}</td>
                    <td className="p-4 text-indigo-600 font-bold font-mono">{r.orderId}</td>
                    <td className="p-4 font-semibold text-slate-800">{r.customerName}</td>
                    <td className="p-4 font-mono text-[11px] text-slate-600">
                      {r.sku}
                      <span className="block text-[10px] text-slate-400 font-sans mt-0.5">
                        {skus.find(s => s.id === r.sku)?.name || "Returned Item Specs"}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 border text-[10px] rounded font-bold uppercase ${
                        r.reasonCode === "damaged" ? "bg-red-50 text-red-600 border-red-200" :
                        r.reasonCode === "wrong_item" ? "bg-amber-50 text-amber-600 border-amber-200" :
                        "bg-blue-50 text-blue-600 border-blue-200"
                      }`}>
                        {r.reasonCode.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="p-4 max-w-xs text-slate-500 italic text-[11px]">
                      "{r.conditionLogging}"
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 text-[10px] border font-bold rounded-full ${
                        r.status === "Quarantined" ? "bg-slate-100 text-slate-600 border-slate-300 animate-pulse" :
                        r.status === "Restocked" ? "bg-emerald-50 text-emerald-600 border-emerald-200" :
                        "bg-red-50 text-red-600 border-red-200"
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {r.status === "Quarantined" ? (
                        <div className="flex space-x-1.5 justify-center">
                          <button
                            onClick={() => onUpdateRMAStatus(r.id, "Restocked")}
                            className="bg-emerald-55 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-2 py-1 rounded border border-emerald-200 text-[10px] font-bold flex items-center space-x-1 transition"
                            title="Inspected clean. Restock back to warehouse bins."
                          >
                            <ArchiveRestore className="h-3.5 w-3.5" />
                            <span>Restock</span>
                          </button>
                          <button
                            onClick={() => onUpdateRMAStatus(r.id, "Scrapped")}
                            className="bg-red-50 hover:bg-red-100 text-red-600 px-2 py-1 rounded border border-red-200 text-[10px] font-bold flex items-center space-x-1 transition"
                            title="Defective item. Write-off and scrap."
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            <span>Scrap</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400">Processed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* LOG RETURN MODAL DIALOG */}
      {showAddRmaModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
              <div className="flex items-center space-x-1.5">
                <RotateCcw className="h-5 w-5 text-indigo-400" />
                <h3 className="font-bold">Register Customer Product Return (RMA)</h3>
              </div>
              <button onClick={() => setShowAddRmaModal(false)} className="text-slate-400 hover:text-white font-semibold">✕</button>
            </div>

            <form onSubmit={handleCreateRmaSubmit} className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Select Order ID</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono"
                    value={selectedOrderId}
                    onChange={(e) => handleOrderChange(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Order --</option>
                    {orders.map(o => (
                      <option key={o.id} value={o.id}>{o.id} ({o.customerName})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">Select Returned SKU</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono"
                    value={selectedSku}
                    onChange={(e) => setSelectedSku(e.target.value)}
                    required
                    disabled={!selectedOrderId}
                  >
                    <option value="">-- Choose Item --</option>
                    {orderItems.map(it => (
                      <option key={it.id} value={it.sku}>{it.sku} - {it.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Customer name</label>
                  <input
                    type="text"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-semibold bg-slate-50"
                    value={newRma.customerName}
                    readOnly
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">Return Reason Code</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newRma.reasonCode}
                    onChange={(e) => setNewRma(p => ({ ...p, reasonCode: e.target.value as any }))}
                  >
                    <option value="defective">Defective Hardware / Malfunction</option>
                    <option value="damaged">Damaged in Transit / Courier</option>
                    <option value="wrong_item">Incorrect Product Shipped</option>
                    <option value="no_longer_needed">No longer wanted (Restock candidate)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Condition Inspection & Quarantine Logs</label>
                <textarea
                  className="w-full border border-slate-300 rounded px-2.5 py-1.5 h-20"
                  placeholder="Describe physical condition, pack seal details, and testing inspection outcomes..."
                  value={newRma.conditionLogging}
                  onChange={(e) => setNewRma(p => ({ ...p, conditionLogging: e.target.value }))}
                  required
                />
              </div>

              <div className="bg-amber-50 text-amber-900 border border-amber-200 p-3 rounded-lg flex items-start space-x-2">
                <Info className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-[10px] text-amber-700">
                  Logged returned items enter <span className="font-bold">Quarantine status</span> first. Qualified QA inspectors must examine items prior to issuing Restock or Scrap clearance.
                </p>
              </div>

              <div className="flex space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded shadow-sm transition"
                >
                  Commit Quarantine Record
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddRmaModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold py-2 px-4 rounded transition"
                >
                  Discard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
