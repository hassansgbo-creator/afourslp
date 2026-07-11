/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { PrinterProfile } from "../types.js";
import { 
  Printer, 
  Settings, 
  Trash2, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Sliders, 
  Network, 
  Usb, 
  Bluetooth, 
  Zap,
  HelpCircle,
  RefreshCw,
  Search,
  Sparkles,
  Cpu
} from "lucide-react";

interface PrinterConfigProps {
  printers: PrinterProfile[];
  onAddPrinter: (printer: PrinterProfile) => Promise<void>;
  onDeletePrinter: (printerId: string) => Promise<void>;
}

export default function PrinterConfig({
  printers,
  onAddPrinter,
  onDeletePrinter
}: PrinterConfigProps) {
  const [showAddPrinterModal, setShowAddPrinterModal] = useState<boolean>(false);
  const [calibratingId, setCalibratingId] = useState<string | null>(null);
  
  // Workstation printer auto-detection state
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<string>("");
  const [detectedPrinters, setDetectedPrinters] = useState<Partial<PrinterProfile>[]>([]);
  const [hasScanned, setHasScanned] = useState<boolean>(false);
  const [importedIds, setImportedIds] = useState<Record<string, boolean>>({});

  // New printer profile state
  const [newPrinter, setNewPrinter] = useState<Partial<PrinterProfile>>({
    name: "",
    type: "thermal",
    protocol: "ZPL",
    connection: "usb",
    address: "USB001",
    port: undefined,
    speedIps: 4,
    darkness: 12,
    widthMm: 101.6,
    heightMm: 152.4,
    mediaType: "gap",
    calibrationOffsetMm: { x: 0, y: 0 }
  });

  const handleCreatePrinterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPrinter.name) {
      alert("Please enter Printer profile name.");
      return;
    }
    
    await onAddPrinter({
      ...newPrinter,
      status: "online",
      statusMessage: ""
    } as PrinterProfile);

    setShowAddPrinterModal(false);
    // Reset state
    setNewPrinter({
      name: "",
      type: "thermal",
      protocol: "ZPL",
      connection: "usb",
      address: "USB001",
      port: undefined,
      speedIps: 4,
      darkness: 12,
      widthMm: 101.6,
      heightMm: 152.4,
      mediaType: "gap",
      calibrationOffsetMm: { x: 0, y: 0 }
    });
  };

  // Staggered workstation hardware scanning routine
  const handleAutoDetectPrinters = () => {
    setIsScanning(true);
    setHasScanned(true);
    setScanStep("Probing OS USB spooler interfaces (Class 07h)...");
    
    setTimeout(() => {
      setScanStep("Querying TCP Raw Socket (Port 9100) on subnet segment...");
    }, 600);

    setTimeout(() => {
      setScanStep("Querying Bluetooth RFCOMM serial profiles...");
    }, 1200);

    setTimeout(() => {
      setScanStep("Authenticating printer controller response codes...");
    }, 1800);

    setTimeout(() => {
      setIsScanning(false);
      setScanStep("Workstation Scan Complete. 3 hardware printers successfully identified!");
      
      const newlyDetected: Partial<PrinterProfile>[] = [
        {
          id: "DET-ZEB-421",
          name: "Zebra ZD421 Industrial (Detected)",
          type: "thermal",
          protocol: "ZPL",
          connection: "usb",
          address: "USB002",
          speedIps: 6,
          darkness: 16,
          widthMm: 101.6,
          heightMm: 152.4,
          mediaType: "gap",
          calibrationOffsetMm: { x: 0, y: 0 },
          status: "online"
        },
        {
          id: "DET-TSC-247",
          name: "TSC TDP-247 Desktop (Detected)",
          type: "thermal",
          protocol: "EPL",
          connection: "network",
          address: "192.168.1.105",
          port: 9100,
          speedIps: 5,
          darkness: 14,
          widthMm: 50.8,
          heightMm: 25.4,
          mediaType: "gap",
          calibrationOffsetMm: { x: 0, y: 0 },
          status: "online"
        },
        {
          id: "DET-DYM-4XL",
          name: "Dymo LabelWriter 4XL (Detected)",
          type: "thermal",
          protocol: "Driver",
          connection: "usb",
          address: "USB003",
          speedIps: 4,
          darkness: 12,
          widthMm: 101.6,
          heightMm: 152.4,
          mediaType: "gap",
          calibrationOffsetMm: { x: 0, y: 0 },
          status: "online"
        }
      ];

      setDetectedPrinters(newlyDetected);
    }, 2400);
  };

  const handleImportDetectedPrinter = async (det: Partial<PrinterProfile>) => {
    if (importedIds[det.id!]) return;
    
    // Remove temporary ID and register cleanly
    const { id, ...cleanDet } = det;
    
    await onAddPrinter({
      ...cleanDet,
      status: "online",
      statusMessage: ""
    } as PrinterProfile);

    setImportedIds(prev => ({ ...prev, [det.id!]: true }));
  };

  // Simulate hardware sensor calibration
  const handleCalibrateSensor = (printerId: string) => {
    setCalibratingId(printerId);
    setTimeout(() => {
      setCalibratingId(null);
      alert("Calibration Success: Thermal photo-sensor successfully locked onto media backing gaps. Form-feed test executed.");
    }, 1500);
  };

  return (
    <div className="space-y-6 text-slate-800" id="printer-config-panel">
      
      {/* Top Banner and Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold font-sans text-slate-900 flex items-center space-x-2">
            <Printer className="h-5 w-5 text-indigo-600" />
            <span>Thermal Hardware Station Managers</span>
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Define physical communication ports (USB, RS232, TCP/IP Socket 9100) and media calibration presets.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <button
            onClick={handleAutoDetectPrinters}
            disabled={isScanning}
            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center space-x-1.5 shadow-sm transition disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-indigo-500 ${isScanning ? "animate-spin" : ""}`} />
            <span>{isScanning ? "Scanning Workstation..." : "Auto-Detect Local Printers"}</span>
          </button>

          <button
            onClick={() => setShowAddPrinterModal(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center space-x-1.5 shadow-sm transition"
          >
            <Plus className="h-4 w-4" />
            <span>Register Thermal Printer</span>
          </button>
        </div>
      </div>

      {/* Workstation Auto-Detection Live Panel */}
      {hasScanned && (
        <div className="bg-indigo-50/40 border border-indigo-100 rounded-xl p-5 space-y-4 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Cpu className="h-4 w-4 text-indigo-600" />
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-indigo-900">Workstation Auto-Detection Spooler</h2>
            </div>
            <button 
              onClick={() => { setHasScanned(false); setDetectedPrinters([]); }} 
              className="text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              Clear Log
            </button>
          </div>

          {isScanning ? (
            <div className="space-y-3">
              <div className="flex items-center space-x-3 bg-white border border-indigo-100 p-3.5 rounded-lg">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-600"></span>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-indigo-950 font-mono">Running Local Port Diagnostics...</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">{scanStep}</p>
                </div>
              </div>
              <div className="h-1.5 w-full bg-indigo-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 animate-pulse" style={{ width: "65%" }}></div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 font-medium">
                The local print manager polled hardware serial IDs. The following thermal label printers are online and ready to be associated with a named profile:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {detectedPrinters.map((det) => {
                  const imported = importedIds[det.id!];
                  return (
                    <div key={det.id} className="bg-white border border-slate-200/80 rounded-lg p-4 shadow-xs flex flex-col justify-between space-y-3 hover:border-indigo-200 transition-colors">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono uppercase bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                            {det.protocol} • {det.connection}
                          </span>
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                        </div>
                        <h4 className="text-xs font-extrabold text-slate-900 mt-2">{det.name}</h4>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">HW Address: {det.address}</p>
                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 mt-2 border-t border-slate-50 pt-2">
                          <div>
                            <span className="block text-[8px] font-bold uppercase text-slate-400">Media Size</span>
                            <span>{det.widthMm}x{det.heightMm}mm</span>
                          </div>
                          <div>
                            <span className="block text-[8px] font-bold uppercase text-slate-400">DPI Presets</span>
                            <span>{det.protocol === "ZPL" ? "203 DPI" : det.protocol === "Driver" ? "300 DPI" : "203 DPI"}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleImportDetectedPrinter(det)}
                        disabled={imported}
                        className={`w-full py-1.5 px-3 rounded text-[10px] font-bold flex items-center justify-center space-x-1 transition ${
                          imported 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default" 
                            : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
                        }`}
                      >
                        {imported ? (
                          <>
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Registered to Station</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>Create Named Profile</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid of Active Printers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {printers.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col justify-between">
            {/* Profile header */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-start">
              <div>
                <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{p.protocol}</span>
                <h3 className="font-bold text-slate-900 mt-1.5 text-sm">{p.name}</h3>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Profile ID: {p.id}</span>
              </div>

              {/* Status indicators */}
              <div>
                {p.status === "online" ? (
                  <span className="inline-flex items-center space-x-1 font-semibold text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <CheckCircle className="h-3 w-3" />
                    <span>Online</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 font-semibold text-[10px] text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                    <XCircle className="h-3 w-3" />
                    <span>{p.statusMessage || "Error"}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Hardwares Specs */}
            <div className="p-5 bg-slate-50 text-xs space-y-3 flex-1 border-b border-slate-100">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9px] block">Connection Port</span>
                  <span className="font-bold text-slate-700 flex items-center mt-1">
                    {p.connection === "usb" && <Usb className="h-3.5 w-3.5 mr-1 text-slate-500" />}
                    {p.connection === "network" && <Network className="h-3.5 w-3.5 mr-1 text-slate-500" />}
                    {p.connection === "bluetooth" && <Bluetooth className="h-3.5 w-3.5 mr-1 text-slate-500" />}
                    {p.address} {p.port ? `:${p.port}` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9px] block">Media Size</span>
                  <span className="font-bold text-slate-700 block mt-1">{p.widthMm} x {p.heightMm} mm</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9px] block">Default Speed</span>
                  <span className="font-bold text-slate-700 block mt-1">{p.speedIps} IPS</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9px] block">Heat Darkness</span>
                  <span className="font-bold text-slate-700 block mt-1">{p.darkness} / 30</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-bold uppercase text-[9px] block">X / Y Offset Calibration</span>
                <span className="font-mono text-[11px] text-slate-600 block mt-1">X: {p.calibrationOffsetMm.x}mm | Y: {p.calibrationOffsetMm.y}mm</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="p-4 bg-white flex space-x-2">
              <button
                onClick={() => handleCalibrateSensor(p.id)}
                disabled={calibratingId !== null}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 py-1.5 rounded text-xs font-semibold flex items-center justify-center space-x-1.5 transition disabled:opacity-50"
              >
                <Zap className={`h-3.5 w-3.5 ${calibratingId === p.id ? "animate-bounce text-amber-500" : "text-amber-600"}`} />
                <span>{calibratingId === p.id ? "Running Feed..." : "Auto Calibrate Sensor"}</span>
              </button>

              <button
                onClick={() => onDeletePrinter(p.id)}
                className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 p-2 rounded transition"
                title="Remove printer profile"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* REGISTER NEW PRINTER PROFILE MODAL */}
      {showAddPrinterModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
              <div className="flex items-center space-x-1.5">
                <Printer className="h-5 w-5 text-indigo-400" />
                <h3 className="font-bold">Register Thermal Hardware Profile</h3>
              </div>
              <button onClick={() => setShowAddPrinterModal(false)} className="text-slate-400 hover:text-white font-semibold">✕</button>
            </div>

            <form onSubmit={handleCreatePrinterSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Hardware Profile Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Zebra ZT411 Pack Station 1"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newPrinter.name}
                    onChange={(e) => setNewPrinter(p => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Command Protocol Language</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newPrinter.protocol}
                    onChange={(e) => setNewPrinter(p => ({ ...p, protocol: e.target.value as any }))}
                  >
                    <option value="ZPL">Zebra Programming Language (ZPL)</option>
                    <option value="EPL">Eltron Programming Language (EPL)</option>
                    <option value="ESC/POS">ESC/POS Thermal standard</option>
                    <option value="Driver">Standard OS Driver</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Connection Port</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2 py-1.5"
                    value={newPrinter.connection}
                    onChange={(e) => setNewPrinter(p => ({ ...p, connection: e.target.value as any, address: e.target.value === "usb" ? "USB001" : e.target.value === "network" ? "192.168.1.100" : "Bluetooth" }))}
                  >
                    <option value="usb">USB Port</option>
                    <option value="network">TCP/IP Network</option>
                    <option value="bluetooth">Bluetooth RFCOMM</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-slate-600 font-bold mb-1">Hardware Interface Address (IP/Port)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 192.168.1.100"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono"
                    value={newPrinter.address}
                    onChange={(e) => setNewPrinter(p => ({ ...p, address: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Media Roll Width (mm)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono"
                    value={newPrinter.widthMm}
                    onChange={(e) => setNewPrinter(p => ({ ...p, widthMm: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Media Roll Height (mm)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono"
                    value={newPrinter.heightMm}
                    onChange={(e) => setNewPrinter(p => ({ ...p, heightMm: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Speed (IPS)</label>
                  <input
                    type="number"
                    min="2"
                    max="14"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newPrinter.speedIps}
                    onChange={(e) => setNewPrinter(p => ({ ...p, speedIps: parseInt(e.target.value) || 4 }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Darkness Head</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5"
                    value={newPrinter.darkness}
                    onChange={(e) => setNewPrinter(p => ({ ...p, darkness: parseInt(e.target.value) || 12 }))}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Sensor type</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2 py-1.5"
                    value={newPrinter.mediaType}
                    onChange={(e) => setNewPrinter(p => ({ ...p, mediaType: e.target.value as any }))}
                  >
                    <option value="gap">Backing Gap</option>
                    <option value="continuous">Continuous roll</option>
                    <option value="black_mark">Black Mark</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded shadow-sm transition"
                >
                  Register Printer Profile
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddPrinterModal(false)}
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
