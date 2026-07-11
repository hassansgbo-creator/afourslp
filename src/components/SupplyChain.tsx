/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { Order, SKU, Warehouse, OrderStatus } from "../types.js";
import { 
  Package, 
  ShoppingCart, 
  Layers, 
  Truck, 
  CheckCircle, 
  AlertTriangle, 
  Search, 
  Tag, 
  Plus, 
  BarChart2, 
  ExternalLink,
  ChevronRight,
  Boxes,
  MapPin,
  Barcode,
  Printer
} from "lucide-react";

interface SupplyChainProps {
  orders: Order[];
  skus: SKU[];
  warehouses: Warehouse[];
  onUpdateOrder: (orderId: string, updatedFields: Partial<Order>) => Promise<void>;
  onAddSku: (sku: SKU) => Promise<void>;
  onPrintOrderLabel: (order: Order) => void;
  onPrintSkuLabel: (sku: SKU) => void;
}

export default function SupplyChain({
  orders,
  skus,
  warehouses,
  onUpdateOrder,
  onAddSku,
  onPrintOrderLabel,
  onPrintSkuLabel
}: SupplyChainProps) {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'skus' | 'carriers'>('orders');
  
  // Search and Filter states
  const [orderSearch, setOrderSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // SKU addition states
  const [skuSearch, setSkuSearch] = useState<string>("");
  const [showAddSkuModal, setShowAddSkuModal] = useState<boolean>(false);
  const [newSku, setNewSku] = useState<Partial<SKU>>({
    id: "", name: "", variant: "Standard", brand: "", vendor: "",
    category: "Electronics", stockLevel: 50, safetyThreshold: 10,
    binLocation: "A-01-01", warehouseId: "WH-01"
  });

  // Carrier Rate Shop states
  const [rateWeight, setRateWeight] = useState<number>(1.2);
  const [rateDest, setRateDest] = useState<string>("Dhaka");
  const [rateResults, setRateResults] = useState<any[]>([]);
  const [shopping, setShopping] = useState<boolean>(false);

  // Set initial selected order
  useEffect(() => {
    if (orders.length > 0 && !selectedOrder) {
      setSelectedOrder(orders[0]);
    }
  }, [orders]);

  // Handler for manual rate shopping simulation
  const handleRateShop = () => {
    setShopping(true);
    setTimeout(() => {
      // Simple formula representing actual pricing
      const baseDhl = 25 + rateWeight * 12;
      const baseSteadfast = 8 + rateWeight * 3;
      const baseRedx = 6 + rateWeight * 2.5;

      setRateResults([
        { name: "DHL Express", service: "International Air Priority", eta: "1-2 Days", cost: baseDhl.toFixed(2), score: "Reliable" },
        { name: "Steadfast", service: "Domestic Next-Day Delivery", eta: "24 Hours", cost: baseSteadfast.toFixed(2), score: "Best Domestic" },
        { name: "RedX Logistics", service: "Standard Surface Freight", eta: "2-3 Days", cost: baseRedx.toFixed(2), score: "Economical" }
      ]);
      setShopping(false);
    }, 800);
  };

  const handleCreateSkuSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newSku.id || !newSku.name) {
      alert("Please enter SKU Code and Product Name.");
      return;
    }
    await onAddSku(newSku as SKU);
    setShowAddSkuModal(false);
    // Reset newSku form
    setNewSku({
      id: "", name: "", variant: "Standard", brand: "", vendor: "",
      category: "Electronics", stockLevel: 50, safetyThreshold: 10,
      binLocation: "A-01-01", warehouseId: "WH-01"
    });
  };

  // Filter Orders
  const filteredOrders = orders.filter((o) => {
    const matchSearch = 
      o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.websiteOrderId.toLowerCase().includes(orderSearch.toLowerCase());
    
    const matchStatus = statusFilter === "all" ? true : o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Filter SKUs
  const filteredSkus = skus.filter((s) => {
    return (
      s.id.toLowerCase().includes(skuSearch.toLowerCase()) ||
      s.name.toLowerCase().includes(skuSearch.toLowerCase()) ||
      s.brand.toLowerCase().includes(skuSearch.toLowerCase())
    );
  });

  return (
    <div className="space-y-6" id="supply-chain-panel">
      
      {/* Sub tabs Navigation */}
      <div className="border-b border-slate-200 flex space-x-6">
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`pb-3 text-sm font-semibold flex items-center space-x-1.5 border-b-2 transition ${activeSubTab === 'orders' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Inbound Orders Lifecycle</span>
        </button>
        <button
          onClick={() => setActiveSubTab('skus')}
          className={`pb-3 text-sm font-semibold flex items-center space-x-1.5 border-b-2 transition ${activeSubTab === 'skus' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          <Boxes className="h-4 w-4" />
          <span>SKU Master & Inventory</span>
        </button>
        <button
          onClick={() => setActiveSubTab('carriers')}
          className={`pb-3 text-sm font-semibold flex items-center space-x-1.5 border-b-2 transition ${activeSubTab === 'carriers' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          <Truck className="h-4 w-4" />
          <span>Logistics & Rate Shopping</span>
        </button>
      </div>

      {/* ORDERS LIFECYCLE SUB TAB */}
      {activeSubTab === 'orders' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* Orders list (7 Columns) */}
          <div className="xl:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            
            {/* List Header & Controls */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search ID, customer, order..."
                  className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>

              <div className="flex space-x-2 w-full sm:w-auto justify-end">
                <select
                  className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none font-medium text-slate-700"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending">Pending Allocation</option>
                  <option value="Allocated">Allocated</option>
                  <option value="Packed">Packed</option>
                  <option value="Shipped">Dispatched Shipped</option>
                  <option value="Returned">Returned</option>
                  <option value="Canceled">Canceled</option>
                </select>
              </div>
            </div>

            {/* Main Orders Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                    <th className="p-4">OrderID</th>
                    <th className="p-4">Customer / Date</th>
                    <th className="p-4">Items count</th>
                    <th className="p-4">SLA status</th>
                    <th className="p-4 text-right">Total</th>
                    <th className="p-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No active orders matching filters. Sync with the platform above.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((o) => (
                      <tr
                        key={o.id}
                        onClick={() => setSelectedOrder(o)}
                        className={`hover:bg-slate-50 cursor-pointer transition ${selectedOrder?.id === o.id ? "bg-indigo-50/70 border-l-4 border-l-indigo-600" : ""}`}
                      >
                        <td className="p-4">
                          <span className="font-bold text-slate-900 block">{o.id}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{o.websiteOrderId}</span>
                        </td>
                        <td className="p-4">
                          <span className="block font-semibold text-slate-800">{o.customerName}</span>
                          <span className="text-[10px] text-slate-400">{new Date(o.date).toLocaleDateString()} {new Date(o.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </td>
                        <td className="p-4 text-slate-500">
                          {o.items.reduce((acc, i) => acc + i.quantity, 0)} units
                        </td>
                        <td className="p-4">
                          {o.status !== "Shipped" && o.status !== "Delivered" ? (
                            <span className={`inline-flex items-center space-x-1 font-mono text-[10px] px-1.5 py-0.5 rounded ${o.elapsedHours >= o.slaLimitHours ? "bg-red-50 text-red-600 border border-red-200" : "bg-slate-100 text-slate-600"}`}>
                              <span className={`w-1.5 h-1.5 rounded-full inline-block ${o.elapsedHours >= o.slaLimitHours ? "bg-red-600 animate-ping" : "bg-slate-500"}`} />
                              <span>{o.elapsedHours.toFixed(1)}h / {o.slaLimitHours}h</span>
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-mono">Completed</span>
                          )}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-950">${o.totalAmount}</td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-block border ${
                            o.status === "Pending" ? "bg-amber-50 text-amber-600 border-amber-200" :
                            o.status === "Allocated" ? "bg-blue-50 text-blue-600 border-blue-200" :
                            o.status === "Packed" ? "bg-teal-50 text-teal-600 border-teal-200" :
                            o.status === "Shipped" ? "bg-emerald-50 text-emerald-600 border-emerald-200" :
                            "bg-slate-100 text-slate-500 border-slate-200"
                          }`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>

          {/* Order Details Panel (5 Columns) */}
          <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
            {selectedOrder ? (
              <div className="space-y-6">
                
                {/* Panel Header */}
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{selectedOrder.status}</span>
                    <h2 className="text-lg font-bold text-slate-900 mt-1 flex items-center space-x-1.5">
                      <span>Order Details</span>
                      <span className="text-slate-400 text-sm font-normal">{selectedOrder.id}</span>
                    </h2>
                    <p className="text-slate-400 text-[10px]">Channel ID: {selectedOrder.websiteOrderId} | Date: {new Date(selectedOrder.date).toLocaleString()}</p>
                  </div>

                  <button
                    onClick={() => onPrintOrderLabel(selectedOrder)}
                    className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 p-2 rounded-lg transition text-xs font-semibold flex items-center space-x-1.5"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Print Thermal Label</span>
                  </button>
                </div>

                {/* Warehouse bin details */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold uppercase text-[9px] tracking-wider block">Customer Shipping To</span>
                    <span className="font-bold text-slate-800 block mt-0.5">{selectedOrder.customerName}</span>
                    <span className="text-[10px] text-slate-500">Express Dhaka Zone</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold uppercase text-[9px] tracking-wider block">Assigned Warehouse</span>
                    <span className="font-bold text-slate-800 block mt-0.5 flex items-center space-x-1">
                      <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                      <span>{selectedOrder.warehouseId === "WH-01" ? "Central Dhaka" : "Port Chittagong"}</span>
                    </span>
                    <span className="text-[10px] text-slate-500">Weight: {selectedOrder.weightKg} kg</span>
                  </div>
                </div>

                {/* Items Packing Checklist */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">SKU Checklist</h3>
                  <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                    {selectedOrder.items.map((it) => (
                      <div key={it.id} className="p-3 text-xs flex justify-between items-center hover:bg-slate-50">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded text-[10px]">{it.sku}</span>
                            <span className="font-bold text-slate-500">BIN: {it.binLocation}</span>
                          </div>
                          <span className="text-slate-800 block mt-1 font-semibold">{it.name}</span>
                        </div>

                        <div className="text-right">
                          <span className="text-indigo-600 font-bold block">{it.quantity} x</span>
                          <span className="text-[10px] text-slate-400">${it.price}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Logistics Info and Carrier Allocation */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">Carrier & Routing</h3>
                  
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-slate-400 font-semibold text-[9px] uppercase tracking-wider block mb-1">Carrier Company</label>
                        <select
                          className="w-full bg-white border border-slate-300 rounded px-2 py-1 focus:outline-none"
                          value={selectedOrder.carrier || ""}
                          onChange={(e) => onUpdateOrder(selectedOrder.id, { carrier: e.target.value })}
                        >
                          <option value="">-- No Carrier --</option>
                          <option value="DHL Express">DHL Express</option>
                          <option value="Steadfast">Steadfast Logistics</option>
                          <option value="RedX Logistics">RedX Logistics</option>
                          <option value="Pathao Courier">Pathao Courier</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-slate-400 font-semibold text-[9px] uppercase tracking-wider block mb-1">Service Level</label>
                        <input
                          type="text"
                          className="w-full bg-white border border-slate-300 rounded px-2 py-1 focus:outline-none"
                          placeholder="Standard Ground"
                          value={selectedOrder.shippingService || ""}
                          onChange={(e) => onUpdateOrder(selectedOrder.id, { shippingService: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-400 font-semibold text-[9px] uppercase tracking-wider block mb-1">Generated Tracking ID</label>
                      <input
                        type="text"
                        className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-mono focus:outline-none"
                        placeholder="TRK-MOCK-XXXXX"
                        value={selectedOrder.trackingNumber || ""}
                        onChange={(e) => onUpdateOrder(selectedOrder.id, { trackingNumber: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* Change status controls */}
                <div className="border-t border-slate-100 pt-4 flex space-x-2">
                  {selectedOrder.status === "Pending" && (
                    <button
                      onClick={() => onUpdateOrder(selectedOrder.id, { status: "Allocated" })}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition"
                    >
                      Allocate Inventory Stocks
                    </button>
                  )}
                  {selectedOrder.status === "Allocated" && (
                    <button
                      onClick={() => onUpdateOrder(selectedOrder.id, { status: "Packed" })}
                      className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition"
                    >
                      Commit Packed Dispatch Seal
                    </button>
                  )}
                  {selectedOrder.status === "Packed" && (
                    <button
                      onClick={() => onUpdateOrder(selectedOrder.id, { status: "Shipped", trackingNumber: selectedOrder.trackingNumber || `TRK-MOCK-${Math.floor(100000 + Math.random() * 900000)}`, carrier: selectedOrder.carrier || "DHL Express", shippingService: selectedOrder.shippingService || "Standard Economy" })}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition"
                    >
                      Ship Carrier Handover
                    </button>
                  )}
                  {selectedOrder.status === "Shipped" && (
                    <button
                      onClick={() => onUpdateOrder(selectedOrder.id, { status: "Delivered" })}
                      className="flex-1 bg-slate-900 hover:bg-slate-850 text-white text-xs font-semibold py-2 px-3 rounded-lg transition"
                    >
                      Mark Courier Delivered
                    </button>
                  )}
                  
                  <button
                    onClick={() => onUpdateOrder(selectedOrder.id, { status: "Canceled" })}
                    className="border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold py-2 px-3 rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>

              </div>
            ) : (
              <div className="text-center text-slate-400 py-12 text-sm">
                Select an order from the master list to review operations.
              </div>
            )}
          </div>

        </div>
      )}

      {/* SKU MASTER SUB TAB */}
      {activeSubTab === 'skus' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Filter by SKU Code, Product name, brand..."
                className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={skuSearch}
                onChange={(e) => setSkuSearch(e.target.value)}
              />
            </div>

            <button
              onClick={() => setShowAddSkuModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center space-x-1.5 transition w-full sm:w-auto justify-center"
            >
              <Plus className="h-4 w-4" />
              <span>Register Product SKU</span>
            </button>
          </div>

          {/* Master SKU Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                    <th className="p-4">SKU Code</th>
                    <th className="p-4">Product Specifications</th>
                    <th className="p-4">Barcode / GTIN</th>
                    <th className="p-4">Bin Location</th>
                    <th className="p-4">Warehouse ID</th>
                    <th className="p-4 text-center">Physical Stock</th>
                    <th className="p-4 text-center">Safety Bounds</th>
                    <th className="p-4 text-center">NiceLabel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredSkus.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400">No SKU catalog found matching your keywords.</td>
                    </tr>
                  ) : (
                    filteredSkus.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50 transition">
                        <td className="p-4">
                          <span className="font-bold text-slate-900 block font-mono">{s.id}</span>
                          <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded mt-1 inline-block">{s.category}</span>
                        </td>
                        <td className="p-4 max-w-xs">
                          <span className="font-semibold text-slate-800 block">{s.name}</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Variant: {s.variant} | Brand: {s.brand || "Generic"}</span>
                          {s.lotExpiry && <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-100 px-1 py-0.2 rounded mt-1 inline-block">Lot Exp: {s.lotExpiry}</span>}
                        </td>
                        <td className="p-4">
                          <span className="font-mono text-slate-500 flex items-center space-x-1.5">
                            <Barcode className="h-4 w-4 text-slate-400" />
                            <span>{s.barcode}</span>
                          </span>
                          <span className="text-[9px] text-slate-400 block">HS: {s.hsCode}</span>
                        </td>
                        <td className="p-4">
                          <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono px-2 py-0.5 rounded text-[10px] font-bold">
                            {s.binLocation}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{s.warehouseId === "WH-01" ? "Central Dhaka" : "Port Chittagong"}</td>
                        <td className="p-4 text-center">
                          <span className={`text-sm font-bold ${s.stockLevel <= s.safetyThreshold ? "text-red-600" : "text-slate-950"}`}>
                            {s.stockLevel} units
                          </span>
                        </td>
                        <td className="p-4 text-center text-slate-400 font-mono">
                          {s.safetyThreshold} Min
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => onPrintSkuLabel(s)}
                            className="bg-slate-55 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-1.5 rounded border border-indigo-200 transition"
                            title="Print Product SKU label"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LOGISTICS & CARRIER RATE SHOP SUB TAB */}
      {activeSubTab === 'carriers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Form input for rate calculator */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-1.5 border-b border-slate-100 pb-3">
              <Truck className="h-5 w-5 text-indigo-600" />
              <span>Real-Time Carrier Rate Shopping</span>
            </h2>
            <p className="text-slate-400 text-xs">Determine best economic routes based on physical package weight, destination zone, and SLA goals.</p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Consignment Physical Weight (KG)</label>
                <input
                  type="number"
                  step="0.1"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-semibold"
                  value={rateWeight}
                  onChange={(e) => setRateWeight(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Destination Location Zone</label>
                <select
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-semibold text-slate-700"
                  value={rateDest}
                  onChange={(e) => setRateDest(e.target.value)}
                >
                  <option value="Dhaka">Dhaka Metropolitan Area</option>
                  <option value="Chittagong">Chittagong Division</option>
                  <option value="Sylhet">Sylhet Metropolitan</option>
                  <option value="Rajshahi">Rajshahi division</option>
                  <option value="International">International Shipping (Air)</option>
                </select>
              </div>

              <button
                onClick={handleRateShop}
                disabled={shopping}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg transition"
              >
                {shopping ? "Consulting Partner Logistics APIs..." : "Shop Best Shipping Rates"}
              </button>
            </div>
          </div>

          {/* Rate results output */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center space-x-1.5 border-b border-slate-100 pb-3">
                <BarChart2 className="h-5 w-5 text-indigo-600" />
                <span>Available Broker Rates</span>
              </h2>
              
              {rateResults.length > 0 ? (
                <div className="divide-y divide-slate-100 mt-2">
                  {rateResults.map((r, idx) => (
                    <div key={idx} className="py-3 text-xs flex justify-between items-center hover:bg-slate-50">
                      <div>
                        <span className="font-bold text-slate-800 block">{r.name}</span>
                        <span className="text-slate-400 text-[10px] block mt-0.5">{r.service}</span>
                        <span className="inline-block bg-slate-100 text-slate-500 font-semibold px-1.5 py-0.2 rounded text-[9px] mt-1">{r.score}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-slate-950 block">${r.cost}</span>
                        <span className="text-indigo-600 font-medium block text-[10px] mt-0.5">{r.eta} Transit</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Fill consignment values and trigger rate search to query real-time broker prices.
                </div>
              )}
            </div>

            {rateResults.length > 0 && (
              <div className="bg-sky-50 text-sky-800 p-3 rounded-lg border border-sky-100 flex items-start space-x-2 text-[11px]">
                <CheckCircle className="h-4 w-4 text-sky-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-bold">Dispatch Optimization:</span> Steadfast is recommended for Dhaka domestic, while DHL Express handles all automated airway manifest generations.
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ADD SKU MASTER MODAL DIALOG */}
      {showAddSkuModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
              <div className="flex items-center space-x-1.5">
                <Boxes className="h-5 w-5 text-indigo-400" />
                <h3 className="font-bold">Register New Product SKU</h3>
              </div>
              <button onClick={() => setShowAddSkuModal(false)} className="text-slate-400 hover:text-white font-semibold">✕</button>
            </div>

            <form onSubmit={handleCreateSkuSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">SKU ID Code (Unique)</label>
                  <input
                    type="text"
                    required
                    placeholder="SKU-PHONE-XYZ"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono"
                    value={newSku.id}
                    onChange={(e) => setNewSku(p => ({ ...p, id: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Product Barcode (UPC/GTIN)</label>
                  <input
                    type="text"
                    placeholder="194253908124"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.barcode}
                    onChange={(e) => setNewSku(p => ({ ...p, barcode: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Product Master Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., iPhone 15 Pro Max Silicon Protection Case"
                  className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                  value={newSku.name}
                  onChange={(e) => setNewSku(p => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Variant details</label>
                  <input
                    type="text"
                    placeholder="e.g. Blue / 256GB"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.variant}
                    onChange={(e) => setNewSku(p => ({ ...p, variant: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">HS Code (Customs)</label>
                  <input
                    type="text"
                    placeholder="8517.13.00"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.hsCode}
                    onChange={(e) => setNewSku(p => ({ ...p, hsCode: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Brand Name</label>
                  <input
                    type="text"
                    placeholder="Apple"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.brand}
                    onChange={(e) => setNewSku(p => ({ ...p, brand: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Vendor Provider</label>
                  <input
                    type="text"
                    placeholder="Genex BD"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.vendor}
                    onChange={(e) => setNewSku(p => ({ ...p, vendor: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Initial Stock Level</label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.stockLevel}
                    onChange={(e) => setNewSku(p => ({ ...p, stockLevel: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Safety Threshold</label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.safetyThreshold}
                    onChange={(e) => setNewSku(p => ({ ...p, safetyThreshold: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Bin Allocation</label>
                  <input
                    type="text"
                    placeholder="A-04-12"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono"
                    value={newSku.binLocation}
                    onChange={(e) => setNewSku(p => ({ ...p, binLocation: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Category Group</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.category}
                    onChange={(e) => setNewSku(p => ({ ...p, category: e.target.value }))}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Apparel">Apparel</option>
                    <option value="Accessories">Accessories</option>
                    <option value="General">General Category</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">Fulfillment Site</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newSku.warehouseId}
                    onChange={(e) => setNewSku(p => ({ ...p, warehouseId: e.target.value }))}
                  >
                    {warehouses.map(wh => (
                      <option key={wh.id} value={wh.id}>{wh.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded shadow-sm transition"
                >
                  Commit Register SKU
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddSkuModal(false)}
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
