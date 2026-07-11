/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { LabelTemplate, PrinterProfile } from "../types.js";
import { Printer, Sliders, Copy, Play, CheckCircle2, AlertTriangle, FileCode } from "lucide-react";

interface PrintFormProps {
  initialTemplate?: LabelTemplate;
  templates: LabelTemplate[];
  printers: PrinterProfile[];
  orderContext?: any; // Pass order variables if printing from an order
  skuContext?: any; // Pass SKU variables if printing from a product
  onClose?: () => void;
  onExecutePrintJob?: (params: {
    templateId: string;
    printerId: string;
    variables: Record<string, string>;
    copies: number;
    speed?: number;
    darkness?: number;
  }) => Promise<{ success: boolean; error?: string; rawCode?: string }>;
}

export default function NiceLabelPrintForm({
  initialTemplate,
  templates,
  printers,
  orderContext,
  skuContext,
  onClose,
  onExecutePrintJob
}: PrintFormProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<LabelTemplate | null>(initialTemplate || templates[0] || null);
  const [selectedPrinter, setSelectedPrinter] = useState<PrinterProfile | null>(null);
  const [copies, setCopies] = useState<number>(1);
  const [sets, setSets] = useState<number>(1);
  const [unlimited, setUnlimited] = useState<boolean>(false);
  
  // Speed and darkness overrides
  const [speed, setSpeed] = useState<number>(4);
  const [darkness, setDarkness] = useState<number>(12);
  
  // Custom variables state
  const [variables, setVariables] = useState<Record<string, string>>({});
  
  // Print Job Result State
  const [printing, setPrinting] = useState<boolean>(false);
  const [printSuccess, setPrintSuccess] = useState<any>(null);

  // Initialize variables from template
  useEffect(() => {
    if (selectedTemplate) {
      const vars: Record<string, string> = {};
      
      // Determine default values based on context
      selectedTemplate.elements.forEach((el) => {
        if (el.variableBinding) {
          let val = el.content.replace(/[{}]/g, ""); // default label text
          
          if (skuContext) {
            if (el.variableBinding === "sku_name") val = skuContext.name || val;
            if (el.variableBinding === "sku_barcode") val = skuContext.barcode || val;
            if (el.variableBinding === "sku_id") val = skuContext.id || val;
            if (el.variableBinding === "sku_bin") val = skuContext.binLocation || val;
          } else if (orderContext) {
            if (el.variableBinding === "customer_name") val = orderContext.customerName || val;
            if (el.variableBinding === "order_id") val = orderContext.id || val;
            if (el.variableBinding === "tracking_no") val = orderContext.trackingNumber || "TRK-DHL-887321";
            if (el.variableBinding === "carrier_name") val = orderContext.carrier || "DHL Express";
            if (el.variableBinding === "service_name") val = orderContext.shippingService || "Standard Express";
            if (el.variableBinding === "weight_kg") val = orderContext.weightKg?.toString() || "1.2";
            if (el.variableBinding === "date_now") val = new Date().toLocaleDateString();
          } else {
            // General defaults
            if (el.variableBinding === "customer_name") val = "John Doe";
            if (el.variableBinding === "order_id") val = "ORD-99812";
            if (el.variableBinding === "tracking_no") val = "TRK-MOCK-77112";
            if (el.variableBinding === "carrier_name") val = "Steadfast";
            if (el.variableBinding === "service_name") val = "Next-Day Delivery";
            if (el.variableBinding === "weight_kg") val = "1.5";
            if (el.variableBinding === "date_now") val = new Date().toLocaleDateString();
            if (el.variableBinding === "sku_name") val = "Logitech MX Master Mouse";
            if (el.variableBinding === "sku_barcode") val = "097855173361";
            if (el.variableBinding === "sku_id") val = "SKU-LOG-MX3";
            if (el.variableBinding === "sku_bin") val = "A-01-02";
          }
          vars[el.variableBinding] = val;
        }
      });
      setVariables(vars);
      setSpeed(selectedTemplate.type === "shipping" ? 6 : 4);
      setDarkness(selectedTemplate.type === "pallet" ? 20 : 12);
    }
  }, [selectedTemplate, orderContext, skuContext]);

  // Set default printer
  useEffect(() => {
    if (printers.length > 0 && !selectedPrinter) {
      const defaultPrn = printers.find((p) => p.status === "online") || printers[0];
      setSelectedPrinter(defaultPrn);
    }
  }, [printers, selectedPrinter]);

  // Handle printer change to load its default speed & darkness
  const handlePrinterChange = (printerId: string) => {
    const prn = printers.find(p => p.id === printerId) || null;
    setSelectedPrinter(prn);
    if (prn) {
      setSpeed(prn.speedIps);
      setDarkness(prn.darkness);
    }
  };

  const handleVariableChange = (key: string, val: string) => {
    setVariables(prev => ({ ...prev, [key]: val }));
  };

  const triggerPrint = async (isTest: boolean = false) => {
    if (!selectedTemplate || !selectedPrinter) return;

    setPrinting(true);
    setPrintSuccess(null);

    try {
      if (onExecutePrintJob) {
        const result = await onExecutePrintJob({
          templateId: selectedTemplate.id,
          printerId: selectedPrinter.id,
          variables,
          copies: isTest ? 1 : copies,
          speed,
          darkness
        });
        
        if (result.success) {
          setPrintSuccess({ success: true, rawCode: result.rawCode });
        } else {
          alert("Print failed: " + (result.error || "Unknown error"));
        }
      } else {
        const response = await fetch("/api/print-job", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: selectedTemplate.id,
            printerId: selectedPrinter.id,
            variables,
            copies: isTest ? 1 : copies,
            sets: isTest ? 1 : sets,
            speed,
            darkness
          })
        });

        const data = await response.json();
        if (data.success) {
          setPrintSuccess(data);
        } else {
          alert("Print failed: " + data.error);
        }
      }
    } catch (e) {
      console.error(e);
      alert("Error initiating print job.");
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden text-slate-800" id="print-form-container">
      {/* Form Header */}
      <div className="bg-white px-6 py-4 flex items-center justify-between text-slate-900 border-b border-slate-200">
        <div className="flex items-center space-x-2.5">
          <Printer className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-extrabold font-sans tracking-tight">NiceLabel-Style Smart Print Form</h2>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900 font-bold transition-colors">✕</button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        
        {/* Left Column: Print Settings */}
        <div className="lg:col-span-7 p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Template & Printer Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Label Template</label>
              <select
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                value={selectedTemplate?.id || ""}
                onChange={(e) => setSelectedTemplate(templates.find((t) => t.id === e.target.value) || null)}
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({t.widthMm}x{t.heightMm}mm)</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Target Thermal Printer</label>
              <select
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                value={selectedPrinter?.id || ""}
                onChange={(e) => handlePrinterChange(e.target.value)}
              >
                <option value="">-- Choose Workstation Printer --</option>
                {printers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.status === "online" ? "● Online" : "⚠️ " + p.statusMessage || "Offline"}
                  </option>
                ))}
              </select>
              {selectedPrinter?.status !== "online" && selectedPrinter && (
                <div className="flex items-center space-x-1 mt-1 text-xs text-amber-600 font-medium">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Printer is currently offline: {selectedPrinter.statusMessage || "Error state"}</span>
                </div>
              )}
            </div>
          </div>

          {/* Quantities Panel */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-4">
            <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1">
              <Copy className="h-4 w-4 text-slate-500" />
              <span>Quantity Settings</span>
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Copies per label</label>
                <input
                  type="number"
                  min="1"
                  disabled={unlimited}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-semibold text-center focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={copies}
                  onChange={(e) => setCopies(Math.max(1, parseInt(e.target.value) || 1))}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Label Sets (repeat job)</label>
                <input
                  type="number"
                  min="1"
                  disabled={unlimited}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-semibold text-center focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={sets}
                  onChange={(e) => setSets(Math.max(1, parseInt(e.target.value) || 1))}
                />
              </div>

              <div className="flex items-end pb-1.5">
                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    checked={unlimited}
                    onChange={(e) => setUnlimited(e.target.checked)}
                  />
                  <span className="text-xs font-semibold text-slate-600">Unlimited Data Run</span>
                </label>
              </div>
            </div>
          </div>

          {/* Variables Inputs - Dynamic prompts based on NiceLabel standard */}
          {Object.keys(variables).length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Variable Prompts (Bound Data Sources)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                {Object.keys(variables).map((vKey) => (
                  <div key={vKey}>
                    <label className="block text-xs font-medium text-slate-600 mb-1 capitalize">
                      {vKey.replace(/_/g, " ")}
                    </label>
                    <input
                      type="text"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={variables[vKey]}
                      onChange={(e) => handleVariableChange(vKey, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Speed & Darkness Calibration */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1">
              <Sliders className="h-4 w-4 text-slate-500" />
              <span>Integrated Hardware Calibrations</span>
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                  <span>Print Speed</span>
                  <span>{speed} IPS</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="12"
                  className="w-full accent-indigo-600"
                  value={speed}
                  onChange={(e) => setSpeed(parseInt(e.target.value))}
                />
                <span className="text-[10px] text-slate-400">Higher speed is optimal for continuous rolls.</span>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                  <span>Heat Darkness</span>
                  <span>{darkness}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  className="w-full accent-indigo-600"
                  value={darkness}
                  onChange={(e) => setDarkness(parseInt(e.target.value))}
                />
                <span className="text-[10px] text-slate-400">Increase density if barcodes fade or bleed.</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-2">
            <button
              onClick={() => triggerPrint(false)}
              disabled={printing || !selectedPrinter}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:shadow transition flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              <span>{printing ? "Transmitting..." : "Send to Print Queue"}</span>
            </button>
            <button
              onClick={() => triggerPrint(true)}
              disabled={printing || !selectedPrinter}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-sm font-semibold py-2.5 px-4 rounded-lg transition flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>Test Print (1 Copy)</span>
            </button>
          </div>

        </div>

        {/* Right Column: Visual Label Preview & Code output */}
        <div className="lg:col-span-5 p-6 bg-slate-50 flex flex-col justify-between space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              WYSIWYG Live Media Preview ({selectedTemplate?.widthMm} x {selectedTemplate?.heightMm} mm)
            </label>
            
            {/* Visual Preview Card representing NiceLabel Preview */}
            {selectedTemplate ? (
              <div 
                className={`relative mx-auto bg-white shadow-md border-2 border-slate-300 rounded p-4 flex flex-col justify-between text-black select-none`}
                style={{
                  width: selectedTemplate.orientation === 'portrait' ? '220px' : '300px',
                  height: selectedTemplate.orientation === 'portrait' ? '320px' : '200px',
                  fontFamily: 'system-ui, sans-serif'
                }}
              >
                {/* Simulated Thermal Burn marks */}
                <div className="absolute inset-0 border border-slate-100 pointer-events-none rounded" />
                
                {selectedTemplate.elements.map((el) => {
                  let text = el.content;
                  if (el.variableBinding) {
                    text = variables[el.variableBinding] || el.content;
                  }

                  // Standardized relative layout rendering
                  const posX = `${(el.x / selectedTemplate.widthMm) * 100}%`;
                  const posY = `${(el.y / selectedTemplate.heightMm) * 100}%`;
                  const elemWidth = `${(el.width / selectedTemplate.widthMm) * 100}%`;
                  const elemHeight = `${(el.height / selectedTemplate.heightMm) * 100}%`;

                  if (el.type === "text") {
                    return (
                      <div
                        key={el.id}
                        className="absolute leading-none font-bold select-none overflow-hidden whitespace-nowrap"
                        style={{
                          left: posX,
                          top: posY,
                          width: elemWidth,
                          height: elemHeight,
                          fontSize: el.fontSize ? `${el.fontSize * 0.8}px` : "10px"
                        }}
                      >
                        {text}
                      </div>
                    );
                  }

                  if (el.type === "barcode") {
                    return (
                      <div
                        key={el.id}
                        className="absolute flex flex-col items-center justify-center border border-dashed border-slate-300 bg-slate-50"
                        style={{
                          left: posX,
                          top: posY,
                          width: elemWidth,
                          height: elemHeight,
                        }}
                      >
                        {el.barcodeType === "QR" ? (
                          <div className="w-10 h-10 border border-black bg-slate-900 flex items-center justify-center text-[8px] text-white font-mono">QR</div>
                        ) : (
                          <div className="w-full h-full flex flex-col justify-end items-center">
                            <div className="flex space-x-[2px] items-end h-[70%] w-[90%] pb-1">
                              {[1, 3, 2, 1, 4, 1, 3, 2, 1, 3, 1, 4, 2, 1, 3].map((w, idx) => (
                                <div key={idx} className="bg-black flex-1" style={{ height: `${(w/4)*100}%` }} />
                              ))}
                            </div>
                            <span className="text-[7px] font-mono leading-none">{text.length > 15 ? text.substring(0,12) + "..." : text}</span>
                          </div>
                        )}
                      </div>
                    );
                  }

                  if (el.type === "shape") {
                    return (
                      <div
                        key={el.id}
                        className="absolute bg-black"
                        style={{
                          left: posX,
                          top: posY,
                          width: elemWidth,
                          height: `${el.thickness || 1}px`
                        }}
                      />
                    );
                  }

                  if (el.type === "image") {
                    return (
                      <div
                        key={el.id}
                        className="absolute flex items-center justify-center overflow-hidden"
                        style={{
                          left: posX,
                          top: posY,
                          width: elemWidth,
                          height: elemHeight,
                        }}
                      >
                        <img
                          src={text || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=60"}
                          alt="Live Preview Logo"
                          className="max-w-full max-h-full object-contain pointer-events-none"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            ) : (
              <div className="bg-slate-200 h-64 rounded-xl flex items-center justify-center text-slate-500 text-sm">
                No active template selected
              </div>
            )}
          </div>

          {/* Thermal code visual stream section */}
          <div className="bg-slate-900 rounded-xl p-4 text-white font-mono text-[11px] overflow-hidden flex flex-col h-44">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2 text-slate-400">
              <span className="flex items-center space-x-1.5 font-bold text-[10px] uppercase tracking-wider">
                <FileCode className="h-4 w-4 text-sky-400" />
                <span>Raw Driver Control Stream ({selectedPrinter?.protocol || "ZPL"})</span>
              </span>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-900 font-semibold">
                NiceLabel Out
              </span>
            </div>
            
            {printSuccess ? (
              <pre className="flex-1 overflow-auto whitespace-pre-wrap leading-tight text-emerald-400 pr-2">
                {printSuccess.rawCode}
              </pre>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 text-xs px-4">
                <p>Initiate a print task or "Test Print" to compile visual layout variables to raw controller language streams.</p>
              </div>
            )}
          </div>

          {printSuccess && (
            <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg border border-emerald-200 flex items-start space-x-2 text-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold">Transmission Succeeded:</span> Dynamic job queued successfully to <span className="font-semibold">{printSuccess.printer}</span>. Ready for physical media thermal print head execution.
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
