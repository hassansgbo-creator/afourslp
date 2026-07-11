/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { LabelTemplate, LabelElement, LabelElementType } from "../types.js";
import { 
  FileCode, 
  Save, 
  PlusCircle, 
  Trash2, 
  Settings, 
  Type, 
  Barcode as BarcodeIcon, 
  Square, 
  Move,
  RefreshCw,
  Printer,
  ChevronDown,
  Image as ImageIcon
} from "lucide-react";

interface LabelDesignerProps {
  templates: LabelTemplate[];
  onSaveTemplate: (template: LabelTemplate) => Promise<void>;
  onDeleteTemplate: (templateId: string) => Promise<void>;
  onOpenPrintForm: (template: LabelTemplate) => void;
}

export default function LabelDesigner({
  templates,
  onSaveTemplate,
  onDeleteTemplate,
  onOpenPrintForm
}: LabelDesignerProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<LabelTemplate | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Load first template if none selected
  useEffect(() => {
    if (templates.length > 0 && !selectedTemplate) {
      setSelectedTemplate(templates[0]);
    }
  }, [templates, selectedTemplate]);

  // Handle template switch
  const handleTemplateSwitch = (id: string) => {
    const found = templates.find(t => t.id === id);
    if (found) {
      setSelectedTemplate(found);
      setSelectedElementId(null);
    }
  };

  const handleTemplatePropertyChange = (property: keyof LabelTemplate, value: any) => {
    if (!selectedTemplate) return;
    setSelectedTemplate({
      ...selectedTemplate,
      [property]: value
    });
  };

  // Create a brand new template skeleton
  const handleCreateNewTemplate = () => {
    const newTemp: LabelTemplate = {
      id: "", // Server will generate
      name: "New Custom Shipping 4x6",
      type: "shipping",
      widthMm: 101.6,
      heightMm: 152.4,
      dpi: 203,
      orientation: "portrait",
      mediaType: "gap",
      gapMm: 3,
      elements: [
        { id: "new-e1", type: "text", x: 10, y: 10, width: 80, height: 10, content: "SHIPPING LABEL", fontSize: 14 }
      ],
      version: 1,
      lastModifiedBy: "Designer Operator",
      lastModifiedAt: new Date().toISOString(),
      category: "Custom Layout"
    };
    setSelectedTemplate(newTemp);
    setSelectedElementId("new-e1");
  };

  // Element property overrides
  const handleElementPropertyChange = (elemId: string, property: keyof LabelElement, value: any) => {
    if (!selectedTemplate) return;
    const updatedElements = selectedTemplate.elements.map((el) => {
      if (el.id === elemId) {
        return { ...el, [property]: value };
      }
      return el;
    });
    setSelectedTemplate({
      ...selectedTemplate,
      elements: updatedElements
    });
  };

  // Add layout element
  const handleAddElement = (type: LabelElementType) => {
    if (!selectedTemplate) return;
    
    const newElemId = `elem-${Date.now()}`;
    const newEl: LabelElement = {
      id: newElemId,
      type,
      x: 10,
      y: 30,
      width: type === "barcode" ? 60 : type === "image" ? 30 : 50,
      height: type === "barcode" ? 25 : type === "image" ? 15 : 8,
      content: type === "barcode" 
        ? "{tracking_no}" 
        : type === "image" 
          ? "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=60" 
          : "Label Field Text",
      variableBinding: type === "barcode" ? "tracking_no" : undefined,
      fontSize: type === "text" ? 11 : undefined,
      barcodeType: type === "barcode" ? "CODE128" : undefined,
      thickness: type === "shape" ? 1 : undefined
    };

    setSelectedTemplate({
      ...selectedTemplate,
      elements: [...selectedTemplate.elements, newEl]
    });
    setSelectedElementId(newElemId);
  };

  const handleDeleteElement = (elemId: string) => {
    if (!selectedTemplate) return;
    setSelectedTemplate({
      ...selectedTemplate,
      elements: selectedTemplate.elements.filter(el => el.id !== elemId)
    });
    setSelectedElementId(null);
  };

  const handleSaveClick = async () => {
    if (!selectedTemplate) return;
    setIsSaving(true);
    try {
      await onSaveTemplate(selectedTemplate);
      alert("Template designs successfully compiled to the central NiceLabel server repository.");
    } catch (e) {
      console.error(e);
      alert("Error saving design template.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTemplateClick = async () => {
    if (!selectedTemplate || !selectedTemplate.id) return;
    if (confirm(`Are you sure you want to permanently delete template "${selectedTemplate.name}"?`)) {
      await onDeleteTemplate(selectedTemplate.id);
      setSelectedTemplate(templates[0] || null);
    }
  };

  // Bindings available
  const variableBindingsList = [
    { value: "", label: "None (Static Text)" },
    { value: "order_id", label: "Order ID (e.g. ORD-82731)" },
    { value: "customer_name", label: "Customer Name" },
    { value: "tracking_no", label: "Airway Tracking No" },
    { value: "carrier_name", label: "Carrier (DHL/Steadfast)" },
    { value: "service_name", label: "Shipping Service Level" },
    { value: "weight_kg", label: "Weight in KG" },
    { value: "date_now", label: "Current Printed Date" },
    { value: "sku_name", label: "Product SKU Name" },
    { value: "sku_barcode", label: "SKU Barcode (12-Digit)" },
    { value: "sku_id", label: "SKU Catalog ID" },
    { value: "sku_bin", label: "Stock Bin Allocation" },
    { value: "quantity_cartons", label: "Pallet Carton Count" }
  ];

  const selectedElement = selectedTemplate?.elements.find(el => el.id === selectedElementId);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 text-slate-800" id="designer-container">
      
      {/* Left Sidebar: Select Template & Settings (3 Columns) */}
      <div className="xl:col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-5 h-[80vh] overflow-y-auto">
        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Select Design Template</label>
          <select
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none"
            value={selectedTemplate?.id || ""}
            onChange={(e) => handleTemplateSwitch(e.target.value)}
          >
            {templates.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div className="border-t border-slate-100 pt-4 flex space-x-2">
          <button
            onClick={handleCreateNewTemplate}
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold py-2 px-3 rounded flex items-center justify-center space-x-1.5 transition"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Create New</span>
          </button>
          
          {selectedTemplate?.id && (
            <button
              onClick={handleDeleteTemplateClick}
              className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 p-2 rounded transition"
              title="Delete active template"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {selectedTemplate && (
          <div className="space-y-4 border-t border-slate-100 pt-4 text-xs">
            <h3 className="font-bold text-slate-700 flex items-center space-x-1">
              <Settings className="h-4 w-4 text-slate-500" />
              <span>Media Parameters</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Layout Name</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1"
                  value={selectedTemplate.name}
                  onChange={(e) => handleTemplatePropertyChange("name", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Width (mm)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedTemplate.widthMm}
                    onChange={(e) => handleTemplatePropertyChange("widthMm", parseFloat(e.target.value) || 10)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Height (mm)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedTemplate.heightMm}
                    onChange={(e) => handleTemplatePropertyChange("heightMm", parseFloat(e.target.value) || 10)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">DPI Resolution</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1"
                    value={selectedTemplate.dpi}
                    onChange={(e) => handleTemplatePropertyChange("dpi", parseInt(e.target.value))}
                  >
                    <option value={203}>203 DPI</option>
                    <option value={300}>300 DPI</option>
                    <option value={600}>600 DPI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Orientation</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1"
                    value={selectedTemplate.orientation}
                    onChange={(e) => handleTemplatePropertyChange("orientation", e.target.value)}
                  >
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Media Format</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1"
                    value={selectedTemplate.mediaType}
                    onChange={(e) => handleTemplatePropertyChange("mediaType", e.target.value)}
                  >
                    <option value="gap">Gap Label</option>
                    <option value="continuous">Continuous</option>
                    <option value="black_mark">Black Mark</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Gap Height (mm)</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedTemplate.gapMm}
                    onChange={(e) => handleTemplatePropertyChange("gapMm", parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Middle Grid: WYSIWYG Editor Board (6 Columns) */}
      <div className="xl:col-span-6 bg-slate-100 rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between items-center h-[80vh]">
        {selectedTemplate ? (
          <div className="w-full flex-1 flex flex-col justify-between">
            {/* WYSIWYG Actions header */}
            <div className="bg-white rounded-lg p-2.5 mb-4 border border-slate-200 flex flex-wrap justify-between items-center gap-3">
              <div className="flex space-x-1 text-xs">
                <button
                  onClick={() => handleAddElement("text")}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded flex items-center space-x-1 transition font-bold"
                >
                  <Type className="h-3.5 w-3.5" />
                  <span>+ Add Text</span>
                </button>
                <button
                  onClick={() => handleAddElement("barcode")}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded flex items-center space-x-1 transition font-bold"
                >
                  <BarcodeIcon className="h-3.5 w-3.5" />
                  <span>+ Barcode</span>
                </button>
                <button
                  onClick={() => handleAddElement("shape")}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded flex items-center space-x-1 transition font-bold"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>+ Shape</span>
                </button>
                <button
                  onClick={() => handleAddElement("image")}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded flex items-center space-x-1 transition font-bold"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-blue-600" />
                  <span>+ Image</span>
                </button>
              </div>

              <div className="flex space-x-1.5 text-xs">
                <button
                  onClick={handleSaveClick}
                  disabled={isSaving}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded flex items-center space-x-1 transition font-bold"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{isSaving ? "Saving..." : "Commit Code"}</span>
                </button>
                
                {selectedTemplate.id && (
                  <button
                    onClick={() => onOpenPrintForm(selectedTemplate)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded flex items-center space-x-1 transition font-bold"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print Form</span>
                  </button>
                )}
              </div>
            </div>

            {/* Canvas grid representation of label */}
            <div className="flex-1 flex items-center justify-center p-4">
              <div
                className="relative bg-white shadow-xl border border-slate-300 rounded p-6 overflow-hidden select-none"
                style={{
                  width: selectedTemplate.orientation === "portrait" ? "260px" : "360px",
                  height: selectedTemplate.orientation === "portrait" ? "390px" : "260px",
                  backgroundImage: "radial-gradient(#e2e8f0 1.5px, transparent 1px)",
                  backgroundSize: "16px 16px"
                }}
              >
                {/* Physical Boundary borders */}
                <div className="absolute inset-2 border border-dashed border-slate-200 pointer-events-none rounded" />
                <span className="absolute bottom-2 right-2 text-[9px] text-slate-300 font-mono">SAFE AREA LIMIT</span>

                {selectedTemplate.elements.map((el) => {
                  const active = el.id === selectedElementId;
                  
                  // Position calculations mapped relative to total width & height
                  const posX = `${(el.x / selectedTemplate.widthMm) * 100}%`;
                  const posY = `${(el.y / selectedTemplate.heightMm) * 100}%`;
                  const elemWidth = `${(el.width / selectedTemplate.widthMm) * 100}%`;
                  const elemHeight = `${(el.height / selectedTemplate.heightMm) * 100}%`;

                  return (
                    <div
                      key={el.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedElementId(el.id);
                      }}
                      className={`absolute group cursor-pointer border flex items-center justify-between overflow-hidden select-none ${active ? "border-indigo-600 ring-2 ring-indigo-200 bg-indigo-50/10" : "border-transparent hover:border-slate-300 hover:bg-slate-50/20"}`}
                      style={{
                        left: posX,
                        top: posY,
                        width: elemWidth,
                        height: elemHeight,
                      }}
                    >
                      {el.type === "text" && (
                        <div
                          className="w-full h-full font-bold leading-none select-none overflow-hidden text-black flex items-center"
                          style={{ fontSize: el.fontSize ? `${el.fontSize * 0.9}px` : "11px" }}
                        >
                          {el.variableBinding ? `{${el.variableBinding}}` : el.content}
                        </div>
                      )}

                      {el.type === "barcode" && (
                        <div className="w-full h-full flex flex-col justify-end items-center bg-slate-50/50 p-0.5 border border-dashed border-slate-200 text-black">
                          {el.barcodeType === "QR" ? (
                            <span className="text-[10px] font-mono leading-none font-bold py-2">QR: {el.variableBinding ? `{${el.variableBinding}}` : "QR"}</span>
                          ) : (
                            <div className="w-full h-full flex flex-col justify-end items-center">
                              <div className="flex space-x-[1px] items-end h-[60%] w-[90%] pb-1">
                                {[1, 2, 3, 1, 2, 1, 4, 1, 2, 3, 1, 4].map((h, idx) => (
                                  <div key={idx} className="bg-black flex-1" style={{ height: `${(h/4)*100}%` }} />
                                ))}
                              </div>
                              <span className="text-[8px] font-mono leading-none font-semibold">
                                {el.variableBinding ? `{${el.variableBinding}}` : "Barcode"}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {el.type === "shape" && (
                        <div className="w-full h-full bg-black flex-1" style={{ height: `${el.thickness || 1}px` }} />
                      )}

                      {el.type === "image" && (
                        <div className="w-full h-full flex items-center justify-center bg-slate-50 border border-slate-200 p-0.5 overflow-hidden">
                          <img
                            src={el.content || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=60"}
                            alt="Label Design Asset"
                            className="max-w-full max-h-full object-contain pointer-events-none"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      {/* Micro selection controller overlays */}
                      {active && (
                        <div className="absolute right-1 top-1 bg-indigo-600 text-white rounded p-0.5 pointer-events-none">
                          <Move className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-center text-[10px] text-slate-400 font-medium">
              Click elements inside canvas boundary to calibrate dimensions or bind variables in the right panel.
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            Select a layout design to start calibration.
          </div>
        )}
      </div>

      {/* Right Sidebar: Active Element Property Panel (3 Columns) */}
      <div className="xl:col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-5 h-[80vh] overflow-y-auto">
        {selectedElement ? (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 uppercase text-[10px] tracking-wider">Element Properties</h3>
              <button
                onClick={() => handleDeleteElement(selectedElement.id)}
                className="text-red-500 hover:text-red-700 font-bold"
                title="Remove Element"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

             {/* Element properties inputs */}
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1 font-bold">
                  {selectedElement.type === "image" ? "Image Asset Source URL" : "Static Custom Value (Default)"}
                </label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono text-[10px]"
                  value={selectedElement.content}
                  onChange={(e) => handleElementPropertyChange(selectedElement.id, "content", e.target.value)}
                />
              </div>

              {selectedElement.type === "image" && (
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-extrabold uppercase text-slate-400">Enterprise Logistics Logo Presets</label>
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => handleElementPropertyChange(selectedElement.id, "content", "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=60")}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2 py-1 rounded text-[9px] border border-slate-200/60 transition"
                    >
                      Minimal Zen
                    </button>
                    <button
                      type="button"
                      onClick={() => handleElementPropertyChange(selectedElement.id, "content", "https://upload.wikimedia.org/wikipedia/commons/b/b3/DHL_Express_logo.svg")}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2 py-1 rounded text-[9px] border border-slate-200/60 transition"
                    >
                      DHL Express
                    </button>
                    <button
                      type="button"
                      onClick={() => handleElementPropertyChange(selectedElement.id, "content", "https://upload.wikimedia.org/wikipedia/commons/2/22/Post_of_Bangladesh_Logo.svg")}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2 py-1 rounded text-[9px] border border-slate-200/60 transition"
                    >
                      BD Post
                    </button>
                    <button
                      type="button"
                      onClick={() => handleElementPropertyChange(selectedElement.id, "content", "https://upload.wikimedia.org/wikipedia/commons/e/e9/FedEx_redesign_logo.svg")}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2 py-1 rounded text-[9px] border border-slate-200/60 transition"
                    >
                      FedEx Cargo
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] text-slate-500 mb-1">Dynamic Variables Link</label>
                <select
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-semibold text-slate-700"
                  value={selectedElement.variableBinding || ""}
                  onChange={(e) => handleElementPropertyChange(selectedElement.id, "variableBinding", e.target.value || undefined)}
                >
                  {variableBindingsList.map((binding, idx) => (
                    <option key={idx} value={binding.value}>{binding.label}</option>
                  ))}
                </select>
                {selectedElement.variableBinding && (
                  <div className="text-[10px] text-indigo-600 font-semibold mt-1">
                    Bound: Field substitutes dynamically from active orders at print run.
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">X Coord (mm)</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedElement.x}
                    onChange={(e) => handleElementPropertyChange(selectedElement.id, "x", parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Y Coord (mm)</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedElement.y}
                    onChange={(e) => handleElementPropertyChange(selectedElement.id, "y", parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Width (mm)</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedElement.width}
                    onChange={(e) => handleElementPropertyChange(selectedElement.id, "width", parseFloat(e.target.value) || 1)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Height (mm)</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedElement.height}
                    onChange={(e) => handleElementPropertyChange(selectedElement.id, "height", parseFloat(e.target.value) || 1)}
                  />
                </div>
              </div>

              {selectedElement.type === "text" && (
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Font Size (pt)</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedElement.fontSize || 10}
                    onChange={(e) => handleElementPropertyChange(selectedElement.id, "fontSize", parseInt(e.target.value) || 6)}
                  />
                </div>
              )}

              {selectedElement.type === "barcode" && (
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Barcode symbology</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1"
                    value={selectedElement.barcodeType || "CODE128"}
                    onChange={(e) => handleElementPropertyChange(selectedElement.id, "barcodeType", e.target.value)}
                  >
                    <option value="CODE128">Code 128 (DHL/Fedex standard)</option>
                    <option value="CODE39">Code 39 (Retail)</option>
                    <option value="QR">QR Code (Mobile Scanning)</option>
                  </select>
                </div>
              )}

              {selectedElement.type === "shape" && (
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">Stroke Thickness</label>
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono"
                    value={selectedElement.thickness || 1}
                    onChange={(e) => handleElementPropertyChange(selectedElement.id, "thickness", parseInt(e.target.value) || 1)}
                  />
                </div>
              )}

            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-12 text-xs flex flex-col items-center justify-center h-full">
            <Move className="h-8 w-8 text-slate-200 mb-2 animate-bounce" />
            <p>Select a layout element inside grid to view coordinates properties.</p>
          </div>
        )}
      </div>

    </div>
  );
}
