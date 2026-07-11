/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Order, SKU, LabelTemplate, PrinterProfile, AuditLog, RMA, Warehouse } from "./src/types.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, "db.json");

// Helper to generate IDs
const generateId = (prefix: string) => `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;

// Initial high-fidelity seed data
const initialWarehouses: Warehouse[] = [
  { id: "WH-01", name: "Dhaka Central Warehouse", code: "DAC-CENTRAL", location: "Tejgaon I/A, Dhaka" },
  { id: "WH-02", name: "Chittagong Port Hub", code: "CGP-PORT", location: "Agrabad C/A, Chittagong" }
];

const initialSKUs: SKU[] = [
  {
    id: "SKU-IPH15-BLK",
    name: "iPhone 15 Pro Max (Black Silicon Case)",
    variant: "Black / 256GB",
    barcode: "194253908124",
    hsCode: "8517.13.00",
    lotExpiry: "LOT-2026-09",
    brand: "Apple",
    vendor: "Genex BD Ltd",
    category: "Electronics",
    stockLevel: 145,
    safetyThreshold: 20,
    binLocation: "A-04-12",
    warehouseId: "WH-01"
  },
  {
    id: "SKU-NK-AIR-10",
    name: "Nike Air Max 90 Running Shoes",
    variant: "US Size 10 / White",
    barcode: "091204857214",
    hsCode: "6404.11.90",
    lotExpiry: "",
    brand: "Nike",
    vendor: "Nike Bangladesh Ltd",
    category: "Footwear",
    stockLevel: 8, // Low Stock!
    safetyThreshold: 15,
    binLocation: "B-12-03",
    warehouseId: "WH-01"
  },
  {
    id: "SKU-MCH-TSH-M",
    name: "Minimalist Cotton T-Shirt",
    variant: "Medium / Off-White",
    barcode: "400638133393",
    hsCode: "6109.10.00",
    lotExpiry: "LOT-TEX-44",
    brand: "Apex",
    vendor: "Apex Textiles Ltd",
    category: "Apparel",
    stockLevel: 420,
    safetyThreshold: 50,
    binLocation: "C-01-08",
    warehouseId: "WH-02"
  },
  {
    id: "SKU-LOG-MX3",
    name: "Logitech MX Master 3S Wireless Mouse",
    variant: "Graphite",
    barcode: "097855173361",
    hsCode: "8471.60.70",
    lotExpiry: "LOT-LOG-2026",
    brand: "Logitech",
    vendor: "Redington BD Ltd",
    category: "Electronics",
    stockLevel: 55,
    safetyThreshold: 12,
    binLocation: "A-01-02",
    warehouseId: "WH-01"
  }
];

const initialOrders: Order[] = [
  {
    id: "ORD-82731",
    websiteOrderId: "W-10452",
    customerName: "Rezaul Karim",
    date: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    status: "Pending",
    totalAmount: 1470,
    items: [
      { id: "ITEM-1", sku: "SKU-IPH15-BLK", name: "iPhone 15 Pro Max (Black Silicon Case)", quantity: 1, binLocation: "A-04-12", pickedQty: 0, packedQty: 0, price: 1250 },
      { id: "ITEM-2", sku: "SKU-LOG-MX3", name: "Logitech MX Master 3S Wireless Mouse", quantity: 2, binLocation: "A-01-02", pickedQty: 0, packedQty: 0, price: 110 }
    ],
    warehouseId: "WH-01",
    slaLimitHours: 12,
    elapsedHours: 2.0,
    weightKg: 0.8
  },
  {
    id: "ORD-82732",
    websiteOrderId: "W-10453",
    customerName: "Farhana Yasmin",
    date: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
    status: "Allocated",
    totalAmount: 150,
    items: [
      { id: "ITEM-3", sku: "SKU-NK-AIR-10", name: "Nike Air Max 90 Running Shoes", quantity: 1, binLocation: "B-12-03", pickedQty: 1, packedQty: 0, price: 150 }
    ],
    warehouseId: "WH-01",
    slaLimitHours: 12,
    elapsedHours: 5.0,
    weightKg: 1.2
  },
  {
    id: "ORD-82733",
    websiteOrderId: "W-10454",
    customerName: "Anisul Islam",
    date: new Date(Date.now() - 3600000 * 18).toISOString(), // 18 hours ago
    status: "Packed",
    totalAmount: 75,
    trackingNumber: "TRK-DHL-90821",
    carrier: "DHL Express",
    shippingService: "DHL Domestic Economy",
    items: [
      { id: "ITEM-4", sku: "SKU-MCH-TSH-M", name: "Minimalist Cotton T-Shirt", quantity: 3, binLocation: "C-01-08", pickedQty: 3, packedQty: 3, price: 25 }
    ],
    warehouseId: "WH-02",
    slaLimitHours: 24,
    elapsedHours: 18.0,
    weightKg: 0.6
  },
  {
    id: "ORD-82734",
    websiteOrderId: "W-10455",
    customerName: "Tasnim Rahman",
    date: new Date(Date.now() - 3600000 * 25).toISOString(), // 25 hours ago
    status: "Shipped",
    totalAmount: 110,
    trackingNumber: "TRK-STDFST-5521",
    carrier: "Steadfast",
    shippingService: "Next Day Express",
    items: [
      { id: "ITEM-5", sku: "SKU-LOG-MX3", name: "Logitech MX Master 3S Wireless Mouse", quantity: 1, binLocation: "A-01-02", pickedQty: 1, packedQty: 1, price: 110 }
    ],
    warehouseId: "WH-01",
    slaLimitHours: 24,
    elapsedHours: 25.0,
    weightKg: 0.3
  }
];

const initialTemplates: LabelTemplate[] = [
  {
    id: "TMP-SHIP-01",
    name: "DHL Domestic Standard 4x6",
    type: "shipping",
    widthMm: 101.6,
    heightMm: 152.4,
    dpi: 203,
    orientation: "portrait",
    mediaType: "gap",
    gapMm: 3,
    version: 1,
    lastModifiedBy: "Admin",
    lastModifiedAt: new Date().toISOString(),
    category: "Courier Shipping",
    elements: [
      { id: "e1", type: "text", x: 10, y: 10, width: 80, height: 10, content: "DHL EXPRESS - DOMESTIC", fontSize: 16 },
      { id: "e2", type: "shape", x: 5, y: 22, width: 91.6, height: 1, content: "" }, // Horizontal separator
      { id: "e3", type: "text", x: 10, y: 26, width: 80, height: 8, content: "FROM: AFour Fulfillment Centre, Dhaka", fontSize: 10 },
      { id: "e4", type: "text", x: 10, y: 36, width: 80, height: 8, content: "TO: {customer_name}", fontSize: 11, variableBinding: "customer_name" },
      { id: "e5", type: "text", x: 10, y: 46, width: 80, height: 8, content: "ORDER ID: {order_id}", fontSize: 10, variableBinding: "order_id" },
      { id: "e6", type: "text", x: 10, y: 56, width: 80, height: 8, content: "CARRIER: {carrier_name} - {service_name}", fontSize: 10, variableBinding: "carrier_name" },
      { id: "e7", type: "shape", x: 5, y: 68, width: 91.6, height: 1, content: "" }, // Separator
      { id: "e8", type: "barcode", x: 15, y: 75, width: 71.6, height: 35, content: "{tracking_no}", variableBinding: "tracking_no", barcodeType: "CODE128" },
      { id: "e9", type: "text", x: 10, y: 115, width: 80, height: 8, content: "Tracking #: {tracking_no}", fontSize: 11, variableBinding: "tracking_no" },
      { id: "e10", type: "shape", x: 5, y: 128, width: 91.6, height: 1, content: "" },
      { id: "e11", type: "text", x: 10, y: 133, width: 40, height: 8, content: "WEIGHT: {weight_kg} kg", fontSize: 10, variableBinding: "weight_kg" },
      { id: "e12", type: "text", x: 55, y: 133, width: 40, height: 8, content: "DATE: {date_now}", fontSize: 10, variableBinding: "date_now" }
    ]
  },
  {
    id: "TMP-PROD-01",
    name: "Product Barcode Label 2x1",
    type: "product",
    widthMm: 50.8,
    heightMm: 25.4,
    dpi: 203,
    orientation: "landscape",
    mediaType: "gap",
    gapMm: 2,
    version: 1,
    lastModifiedBy: "Warehouse Manager",
    lastModifiedAt: new Date().toISOString(),
    category: "Product SKU",
    elements: [
      { id: "p1", type: "text", x: 3, y: 2, width: 44.8, height: 5, content: "{sku_name}", fontSize: 9, variableBinding: "sku_name" },
      { id: "p2", type: "barcode", x: 5, y: 8, width: 40.8, height: 10, content: "{sku_barcode}", variableBinding: "sku_barcode", barcodeType: "CODE128" },
      { id: "p3", type: "text", x: 3, y: 19, width: 22, height: 4, content: "SKU: {sku_id}", fontSize: 8, variableBinding: "sku_id" },
      { id: "p4", type: "text", x: 26, y: 19, width: 22, height: 4, content: "BIN: {sku_bin}", fontSize: 8, variableBinding: "sku_bin" }
    ]
  },
  {
    id: "TMP-PALL-01",
    name: "Pallet Shipping Label 4x6 (GS1-128)",
    type: "pallet",
    widthMm: 101.6,
    heightMm: 152.4,
    dpi: 300,
    orientation: "portrait",
    mediaType: "gap",
    gapMm: 3,
    version: 1,
    lastModifiedBy: "Admin",
    lastModifiedAt: new Date().toISOString(),
    category: "Logistics Pallet",
    elements: [
      { id: "pl1", type: "text", x: 10, y: 8, width: 80, height: 10, content: "GS1 COURIER TRANSPORT PALLET", fontSize: 14 },
      { id: "pl2", type: "text", x: 10, y: 22, width: 80, height: 8, content: "SSCC CODE: 370012345000000018", fontSize: 11 },
      { id: "pl3", type: "barcode", x: 10, y: 35, width: 80, height: 35, content: "370012345000000018", barcodeType: "CODE128" },
      { id: "pl4", type: "text", x: 10, y: 75, width: 80, height: 8, content: "DESTINATION: TEJGAON HUB", fontSize: 12 },
      { id: "pl5", type: "text", x: 10, y: 88, width: 80, height: 8, content: "TOTAL CARTONS: {quantity_cartons}", fontSize: 10, variableBinding: "quantity_cartons" },
      { id: "pl6", type: "barcode", x: 15, y: 102, width: 71.6, height: 30, content: "{order_id}", variableBinding: "order_id", barcodeType: "QR" }
    ]
  }
];

const initialPrinters: PrinterProfile[] = [
  {
    id: "PRN-01",
    name: "Zebra ZT411 Industrial (Pack Station 1)",
    type: "thermal",
    protocol: "ZPL",
    connection: "usb",
    address: "USB001",
    speedIps: 6,
    darkness: 18,
    widthMm: 101.6,
    heightMm: 152.4,
    mediaType: "gap",
    calibrationOffsetMm: { x: 0, y: 0 },
    status: "online"
  },
  {
    id: "PRN-02",
    name: "TSC DA210 Desktop (Office)",
    type: "thermal",
    protocol: "ZPL",
    connection: "network",
    address: "192.168.1.182",
    port: 9100,
    speedIps: 4,
    darkness: 12,
    widthMm: 50.8,
    heightMm: 25.4,
    mediaType: "gap",
    calibrationOffsetMm: { x: 0, y: 0 },
    status: "online"
  },
  {
    id: "PRN-03",
    name: "MOCK-ESC/POS Direct Thermal (Receipt)",
    type: "thermal",
    protocol: "ESC/POS",
    connection: "usb",
    address: "COM3",
    speedIps: 8,
    darkness: 10,
    widthMm: 80,
    heightMm: 100,
    mediaType: "continuous",
    calibrationOffsetMm: { x: 1, y: -1 },
    status: "error",
    statusMessage: "Cover open"
  }
];

const initialRMAs: RMA[] = [
  {
    id: "RMA-10492",
    orderId: "ORD-82734",
    sku: "SKU-LOG-MX3",
    customerName: "Tasnim Rahman",
    reasonCode: "defective",
    conditionLogging: "Right click occasionally misses. Checked by QC.",
    status: "Quarantined",
    dateCreated: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

const initialLogs: AuditLog[] = [
  { id: "LOG-001", timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), user: "System Initializer", action: "BOOT", module: "SYSTEM", details: "AFour SLP Service successfully booted. SQLite mock file storage initialized.", workstation: "SRV-DAC-01" },
  { id: "LOG-002", timestamp: new Date(Date.now() - 3600000 * 23).toISOString(), user: "Admin", action: "ADD_PRINTER", module: "PRINTER", details: "Added Zebra ZT411 (Pack Station 1) via USB", workstation: "WS-ADMIN-10" },
  { id: "LOG-003", timestamp: new Date(Date.now() - 3600000 * 12).toISOString(), user: "Warehouse Manager", action: "SYNC_ORDERS", module: "SUPPLY_CHAIN", details: "Triggered order sync. Pulled 4 active orders from website shopify-api.", workstation: "WS-WMS-02" },
  { id: "LOG-004", timestamp: new Date(Date.now() - 3600000 * 4).toISOString(), user: "Rezaul Karim", action: "EDIT_TEMPLATE", module: "DESIGNER", details: "Modified DHL Domestic Standard 4x6 template adding dynamic weight field.", workstation: "WS-DESIGN-05" }
];

// Database structure
interface DB {
  warehouses: Warehouse[];
  skus: SKU[];
  orders: Order[];
  templates: LabelTemplate[];
  printers: PrinterProfile[];
  rmas: RMA[];
  logs: AuditLog[];
}

// Read database or seed it
function readDB(): DB {
  if (fs.existsSync(DB_PATH)) {
    try {
      const content = fs.readFileSync(DB_PATH, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      console.error("Error reading database file, reseeding.", e);
    }
  }
  const db: DB = {
    warehouses: initialWarehouses,
    skus: initialSKUs,
    orders: initialOrders,
    templates: initialTemplates,
    printers: initialPrinters,
    rmas: initialRMAs,
    logs: initialLogs
  };
  writeDB(db);
  return db;
}

function writeDB(db: DB) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write database file", e);
  }
}

// Log utility
function appendAuditLog(user: string, action: string, module: string, details: string, workstation = "WS-LOCAL-01") {
  const db = readDB();
  const log: AuditLog = {
    id: generateId("LOG"),
    timestamp: new Date().toISOString(),
    user,
    action,
    module,
    details,
    workstation
  };
  db.logs.unshift(log); // newest first
  writeDB(db);
  return log;
}

// API Routes
app.get("/api/dashboard-stats", (req, res) => {
  const db = readDB();
  const totalOrders = db.orders.length;
  const pendingCount = db.orders.filter(o => o.status === "Pending").length;
  const allocatedCount = db.orders.filter(o => o.status === "Allocated").length;
  const packedCount = db.orders.filter(o => o.status === "Packed").length;
  const shippedCount = db.orders.filter(o => o.status === "Shipped").length;
  
  // Throughput and alerts
  const lowStockAlerts = db.skus.filter(s => s.stockLevel <= s.safetyThreshold).length;
  const totalStockCount = db.skus.reduce((acc, s) => acc + s.stockLevel, 0);

  // SLA tracking (over elapsed SLA or near limit)
  const slaBreached = db.orders.filter(o => o.status !== "Shipped" && o.status !== "Delivered" && o.elapsedHours >= o.slaLimitHours).length;
  const slaWarning = db.orders.filter(o => o.status !== "Shipped" && o.status !== "Delivered" && o.elapsedHours >= o.slaLimitHours * 0.75 && o.elapsedHours < o.slaLimitHours).length;

  res.json({
    totalOrders,
    byStatus: {
      Pending: pendingCount,
      Allocated: allocatedCount,
      Packed: packedCount,
      Shipped: shippedCount,
      Canceled: db.orders.filter(o => o.status === "Canceled").length,
      Returned: db.orders.filter(o => o.status === "Returned").length,
      Delivered: db.orders.filter(o => o.status === "Delivered").length
    },
    lowStockAlerts,
    totalStockCount,
    slaBreached,
    slaWarning,
    throughputPerHour: [4, 7, 12, 18, 11, 15, 9, 14, 21, 16], // Mock hourly points
    recentLogs: db.logs.slice(0, 5)
  });
});

// Orders
app.get("/api/orders", (req, res) => {
  const db = readDB();
  res.json(db.orders);
});

app.post("/api/orders", (req, res) => {
  const db = readDB();
  const order: Order = {
    id: generateId("ORD"),
    websiteOrderId: req.body.websiteOrderId || `W-${Math.floor(10000 + Math.random() * 90000)}`,
    customerName: req.body.customerName || "Walk-in Customer",
    date: new Date().toISOString(),
    status: req.body.status || "Pending",
    totalAmount: Number(req.body.totalAmount) || 0,
    items: req.body.items || [],
    warehouseId: req.body.warehouseId || "WH-01",
    slaLimitHours: Number(req.body.slaLimitHours) || 12,
    elapsedHours: 0,
    weightKg: Number(req.body.weightKg) || 1.0,
    carrier: req.body.carrier || "",
    shippingService: req.body.shippingService || ""
  };
  
  db.orders.unshift(order);
  writeDB(db);
  appendAuditLog("Website Webhook", "ORDER_CREATED", "SUPPLY_CHAIN", `Order ${order.id} (${order.websiteOrderId}) received via webhook sync.`);
  res.status(201).json(order);
});

app.put("/api/orders/:id", (req, res) => {
  const db = readDB();
  const index = db.orders.findIndex(o => o.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const existingOrder = db.orders[index];
  const updatedOrder = { ...existingOrder, ...req.body };
  
  db.orders[index] = updatedOrder;
  writeDB(db);

  if (existingOrder.status !== updatedOrder.status) {
    appendAuditLog("Operator", "STATUS_CHANGE", "SUPPLY_CHAIN", `Order ${updatedOrder.id} changed status from ${existingOrder.status} to ${updatedOrder.status}`);
  } else {
    appendAuditLog("Operator", "ORDER_UPDATE", "SUPPLY_CHAIN", `Order ${updatedOrder.id} items/shipping details updated`);
  }

  res.json(updatedOrder);
});

// SKUs
app.get("/api/skus", (req, res) => {
  const db = readDB();
  res.json(db.skus);
});

app.post("/api/skus", (req, res) => {
  const db = readDB();
  const existingIndex = db.skus.findIndex(s => s.id === req.body.id);
  
  const sku: SKU = {
    id: req.body.id || generateId("SKU"),
    name: req.body.name || "Untitled Product",
    variant: req.body.variant || "Standard",
    barcode: req.body.barcode || Math.floor(100000000000 + Math.random() * 900000000000).toString(),
    hsCode: req.body.hsCode || "8500.00.00",
    lotExpiry: req.body.lotExpiry || "",
    brand: req.body.brand || "Generic",
    vendor: req.body.vendor || "Direct Import",
    category: req.body.category || "General",
    stockLevel: Number(req.body.stockLevel) || 0,
    safetyThreshold: Number(req.body.safetyThreshold) || 10,
    binLocation: req.body.binLocation || "A-01-01",
    warehouseId: req.body.warehouseId || "WH-01"
  };

  if (existingIndex !== -1) {
    db.skus[existingIndex] = sku;
    appendAuditLog("Admin", "UPDATE_SKU", "INVENTORY", `SKU ${sku.id} master data and stock level updated to ${sku.stockLevel}`);
  } else {
    db.skus.push(sku);
    appendAuditLog("Admin", "ADD_SKU", "INVENTORY", `New SKU ${sku.id} (${sku.name}) added to Master Catalog`);
  }

  writeDB(db);
  res.status(201).json(sku);
});

// Label Templates
app.get("/api/templates", (req, res) => {
  const db = readDB();
  res.json(db.templates);
});

app.post("/api/templates", (req, res) => {
  const db = readDB();
  const template: LabelTemplate = {
    id: req.body.id || generateId("TMP"),
    name: req.body.name || "New Template",
    type: req.body.type || "shipping",
    widthMm: Number(req.body.widthMm) || 101.6,
    heightMm: Number(req.body.heightMm) || 152.4,
    dpi: Number(req.body.dpi) || 203,
    orientation: req.body.orientation || "portrait",
    mediaType: req.body.mediaType || "gap",
    gapMm: Number(req.body.gapMm) || 3,
    elements: req.body.elements || [],
    version: Number(req.body.version || 1) + (req.body.id ? 1 : 0),
    lastModifiedBy: req.body.lastModifiedBy || "Operator",
    lastModifiedAt: new Date().toISOString(),
    category: req.body.category || "General"
  };

  const existingIndex = db.templates.findIndex(t => t.id === template.id);
  if (existingIndex !== -1) {
    db.templates[existingIndex] = template;
    appendAuditLog(template.lastModifiedBy, "EDIT_TEMPLATE", "DESIGNER", `Label Template ${template.id} updated to version ${template.version}`);
  } else {
    db.templates.push(template);
    appendAuditLog(template.lastModifiedBy, "CREATE_TEMPLATE", "DESIGNER", `New Label Template ${template.id} (${template.name}) created`);
  }

  writeDB(db);
  res.status(201).json(template);
});

app.delete("/api/templates/:id", (req, res) => {
  const db = readDB();
  const filtered = db.templates.filter(t => t.id !== req.params.id);
  if (filtered.length === db.templates.length) {
    return res.status(404).json({ error: "Template not found" });
  }
  db.templates = filtered;
  writeDB(db);
  appendAuditLog("Admin", "DELETE_TEMPLATE", "DESIGNER", `Deleted label template ID ${req.params.id}`);
  res.json({ success: true });
});

// Printer Profiles
app.get("/api/printers", (req, res) => {
  const db = readDB();
  res.json(db.printers);
});

app.post("/api/printers", (req, res) => {
  const db = readDB();
  const printer: PrinterProfile = {
    id: req.body.id || generateId("PRN"),
    name: req.body.name || "Thermal Printer",
    type: req.body.type || "thermal",
    protocol: req.body.protocol || "ZPL",
    connection: req.body.connection || "usb",
    address: req.body.address || "USB001",
    port: req.body.port ? Number(req.body.port) : undefined,
    speedIps: Number(req.body.speedIps) || 4,
    darkness: Number(req.body.darkness) || 12,
    widthMm: Number(req.body.widthMm) || 101.6,
    heightMm: Number(req.body.heightMm) || 152.4,
    mediaType: req.body.mediaType || "gap",
    calibrationOffsetMm: req.body.calibrationOffsetMm || { x: 0, y: 0 },
    status: req.body.status || "online",
    statusMessage: req.body.statusMessage || ""
  };

  const existingIndex = db.printers.findIndex(p => p.id === printer.id);
  if (existingIndex !== -1) {
    db.printers[existingIndex] = printer;
    appendAuditLog("Operator", "EDIT_PRINTER", "PRINTER", `Updated configurations for printer profile ${printer.id}`);
  } else {
    db.printers.push(printer);
    appendAuditLog("Operator", "ADD_PRINTER", "PRINTER", `Added new printer profile ${printer.id} (${printer.name})`);
  }

  writeDB(db);
  res.status(201).json(printer);
});

app.delete("/api/printers/:id", (req, res) => {
  const db = readDB();
  const filtered = db.printers.filter(p => p.id !== req.params.id);
  if (filtered.length === db.printers.length) {
    return res.status(404).json({ error: "Printer not found" });
  }
  db.printers = filtered;
  writeDB(db);
  appendAuditLog("Admin", "DELETE_PRINTER", "PRINTER", `Deleted printer profile ${req.params.id}`);
  res.json({ success: true });
});

// RMAs / Returns
app.get("/api/rmas", (req, res) => {
  const db = readDB();
  res.json(db.rmas);
});

app.post("/api/rmas", (req, res) => {
  const db = readDB();
  const rma: RMA = {
    id: req.body.id || generateId("RMA"),
    orderId: req.body.orderId || "ORD-00000",
    sku: req.body.sku || "UNKNOWN",
    customerName: req.body.customerName || "Customer",
    reasonCode: req.body.reasonCode || "defective",
    conditionLogging: req.body.conditionLogging || "",
    status: req.body.status || "Quarantined",
    dateCreated: new Date().toISOString()
  };

  const existingIndex = db.rmas.findIndex(r => r.id === rma.id);
  if (existingIndex !== -1) {
    db.rmas[existingIndex] = rma;
    appendAuditLog("QA Inspector", "UPDATE_RMA", "RETURNS", `RMA ${rma.id} disposition set to ${rma.status}`);

    // If restocking, adjust inventory stock levels
    if (rma.status === "Restocked") {
      const skuObj = db.skus.find(s => s.id === rma.sku);
      if (skuObj) {
        skuObj.stockLevel += 1;
        appendAuditLog("System", "RESTOCK_INVENTORY", "INVENTORY", `SKU ${skuObj.id} stock incremented by 1 from processed RMA ${rma.id}`);
      }
    }
  } else {
    db.rmas.push(rma);
    appendAuditLog("QA Inspector", "CREATE_RMA", "RETURNS", `Logged new return RMA ${rma.id} for order ${rma.orderId}`);
  }

  writeDB(db);
  res.status(201).json(rma);
});

// Audit Logs
app.get("/api/logs", (req, res) => {
  const db = readDB();
  res.json(db.logs);
});

app.post("/api/logs", (req, res) => {
  const log = appendAuditLog(req.body.user, req.body.action, req.body.module, req.body.details, req.body.workstation);
  res.status(201).json(log);
});

// Webhook simulation endpoint
app.post("/api/simulate-webhook", (req, res) => {
  const db = readDB();
  
  // Pick random SKU to build order
  const randomSku = db.skus[Math.floor(Math.random() * db.skus.length)];
  const randomCust = ["Amina Akhtar", "Sajid Hasan", "Michael Chang", "Maliha Chowdhury", "David Miller"][Math.floor(Math.random() * 5)];
  
  const orderId = generateId("ORD");
  const websiteId = `W-${Math.floor(10000 + Math.random() * 90000)}`;
  const itemQty = Math.floor(1 + Math.random() * 3);
  const itemPrice = randomSku ? randomSku.id === "SKU-IPH15-BLK" ? 1250 : randomSku.id === "SKU-NK-AIR-10" ? 150 : 25 : 50;

  const order: Order = {
    id: orderId,
    websiteOrderId: websiteId,
    customerName: randomCust,
    date: new Date().toISOString(),
    status: "Pending",
    totalAmount: itemQty * itemPrice,
    items: [
      {
        id: generateId("ITEM"),
        sku: randomSku ? randomSku.id : "SKU-LOG-MX3",
        name: randomSku ? randomSku.name : "Logitech MX Master 3S Wireless Mouse",
        quantity: itemQty,
        binLocation: randomSku ? randomSku.binLocation : "A-01-02",
        pickedQty: 0,
        packedQty: 0,
        price: itemPrice
      }
    ],
    warehouseId: randomSku ? randomSku.warehouseId : "WH-01",
    slaLimitHours: 12,
    elapsedHours: 0,
    weightKg: Number((0.2 + Math.random() * 1.5).toFixed(2))
  };

  db.orders.unshift(order);
  writeDB(db);
  appendAuditLog("Webhooks Integration", "ORDER_SYNC", "INTEGRATION", `Inbound Shopify Webhook processed. Created local order ${orderId} (${websiteId}) containing ${itemQty}x ${randomSku ? randomSku.id : "MX3"}.`);
  
  res.json({ success: true, order });
});

// Raw NiceLabel / Thermal command simulation endpoint
app.post("/api/print-job", (req, res) => {
  const { templateId, printerId, variables, copies, sets, speed, darkness } = req.body;
  const db = readDB();
  
  const template = db.templates.find(t => t.id === templateId);
  const printer = db.printers.find(p => p.id === printerId);

  if (!template) {
    return res.status(404).json({ error: "Template not found" });
  }

  const printerName = printer ? printer.name : "Default Thermal System";
  const protocol = printer ? printer.protocol : "ZPL";

  // Build raw code simulation
  let rawOutput = "";
  if (protocol === "ZPL") {
    rawOutput += `^XA\n^LH0,0\n^PR${speed || 4},${speed || 4}\n^MD${darkness || 15}\n`;
    rawOutput += `^FS\n^FO20,20^A0N,30,30^FD${template.name}^FS\n`;
    
    // Convert elements to ZPL commands
    template.elements.forEach(el => {
      let content = el.content;
      // substitute variables
      if (el.variableBinding && variables) {
        content = variables[el.variableBinding] || content;
      }
      
      const dpiMultiplier = (template?.dpi || 203) / 25.4; // pixel dots per mm
      const xDots = Math.floor(el.x * dpiMultiplier);
      const yDots = Math.floor(el.y * dpiMultiplier);
      const wDots = Math.floor(el.width * dpiMultiplier);
      const hDots = Math.floor(el.height * dpiMultiplier);

      if (el.type === "text") {
        rawOutput += `^FO${xDots},${yDots}^A0N,${el.fontSize || 20},${el.fontSize || 20}^FD${content}^FS\n`;
      } else if (el.type === "barcode") {
        if (el.barcodeType === "QR") {
          rawOutput += `^FO${xDots},${yDots}^BQN,2,10^FDQA,${content}^FS\n`;
        } else {
          rawOutput += `^FO${xDots},${yDots}^BY3^BCN,${hDots},Y,N^FD${content}^FS\n`;
        }
      } else if (el.type === "shape") {
        rawOutput += `^FO${xDots},${yDots}^GB${wDots},${hDots},${el.thickness || 2}^FS\n`;
      }
    });
    rawOutput += `^PQ${copies || 1},0,1,Y\n^XZ\n`;
  } else if (protocol === "EPL") {
    rawOutput += `N\nQ${Math.floor(template.heightMm * 8)},24\nq${Math.floor(template.widthMm * 8)}\nS${speed || 3}\nD${darkness || 10}\n`;
    template.elements.forEach((el) => {
      let content = el.content;
      if (el.variableBinding && variables) {
        content = variables[el.variableBinding] || content;
      }
      const xDots = Math.floor(el.x * 8);
      const yDots = Math.floor(el.y * 8);
      if (el.type === "text") {
        rawOutput += `A${xDots},${yDots},0,4,1,1,N,"${content}"\n`;
      } else if (el.type === "barcode") {
        rawOutput += `B${xDots},${yDots},0,1,2,3,${el.height || 40},B,"${content}"\n`;
      }
    });
    rawOutput += `P${copies || 1},${sets || 1}\n`;
  } else {
    // ESC/POS or generic driver text format
    rawOutput += `[ESC/POS Thermal Receipt Print Session]\n`;
    rawOutput += `Template: ${template.name}\n`;
    rawOutput += `Printer: ${printerName}\n`;
    rawOutput += `Speed: ${speed || 6} IPS, Darkness: ${darkness || 12}\n`;
    rawOutput += `-------------------------------------------\n`;
    template.elements.forEach(el => {
      let content = el.content;
      if (el.variableBinding && variables) {
        content = variables[el.variableBinding] || content;
      }
      rawOutput += `${el.type.toUpperCase()}: [x=${el.x}mm, y=${el.y}mm] -> ${content}\n`;
    });
    rawOutput += `-------------------------------------------\n`;
    rawOutput += `Job Details: COPIES=${copies || 1}, SETS=${sets || 1}\n`;
  }

  const jobDetails = `Printed template "${template.name}" on printer "${printerName}" with config {Speed: ${speed || "Default"}, Darkness: ${darkness || "Default"}, Copies: ${copies || 1}, Sets: ${sets || 1}}`;
  appendAuditLog("NiceLabel Print Form", "PRINT_JOB_TRIGGER", "PRINTER", jobDetails);

  res.json({
    success: true,
    message: "Label sent to queue successfully.",
    printer: printerName,
    protocol,
    copies: copies || 1,
    sets: sets || 1,
    rawCode: rawOutput,
    timestamp: new Date().toISOString()
  });
});

// Load Vite middleware
const isProd = process.env.NODE_ENV === "production";
if (!isProd) {
  createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  }).then((vite) => {
    app.use(vite.middlewares);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[DEV SERVER] AFour SLP System running on port http://0.0.0.0:${PORT}`);
    });
  });
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PROD SERVER] AFour SLP System running on port http://0.0.0.0:${PORT}`);
  });
}
