/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type OrderStatus = 'Pending' | 'Allocated' | 'Packed' | 'Shipped' | 'Delivered' | 'Canceled' | 'Returned';

export interface OrderItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  binLocation: string;
  pickedQty: number;
  packedQty: number;
  price: number;
}

export interface Order {
  id: string;
  websiteOrderId: string;
  customerName: string;
  date: string;
  status: OrderStatus;
  totalAmount: number;
  trackingNumber?: string;
  carrier?: string;
  shippingService?: string;
  items: OrderItem[];
  warehouseId: string;
  slaLimitHours: number;
  elapsedHours: number;
  weightKg: number;
}

export interface SKU {
  id: string;
  name: string;
  variant: string;
  barcode: string;
  hsCode: string;
  lotExpiry?: string;
  brand: string;
  vendor: string;
  category: string;
  stockLevel: number;
  safetyThreshold: number;
  binLocation: string;
  warehouseId: string;
}

export type LabelElementType = 'text' | 'barcode' | 'image' | 'shape' | 'line';

export interface LabelElement {
  id: string;
  type: LabelElementType;
  x: number; // in pixels or percentage for WYSIWYG
  y: number;
  width: number;
  height: number;
  content: string; // text string, barcode value, or variable binding like {sku_id}
  variableBinding?: string; // order_id, sku_id, customer_name, tracking_no, date, carrier
  fontSize?: number;
  barcodeType?: 'CODE39' | 'CODE128' | 'QR' | 'EAN13';
  shapeType?: 'rect' | 'circle';
  thickness?: number;
}

export interface LabelTemplate {
  id: string;
  name: string;
  type: 'shipping' | 'product' | 'pallet' | 'internal';
  widthMm: number;
  heightMm: number;
  dpi: number;
  orientation: 'portrait' | 'landscape';
  mediaType: 'gap' | 'continuous' | 'black_mark';
  gapMm: number;
  elements: LabelElement[];
  version: number;
  lastModifiedBy: string;
  lastModifiedAt: string;
  category: string;
}

export interface PrinterProfile {
  id: string;
  name: string;
  type: 'thermal' | 'generic';
  protocol: 'ZPL' | 'EPL' | 'ESC/POS' | 'Driver';
  connection: 'usb' | 'network' | 'bluetooth';
  address: string; // Port like COM1, /dev/usb, or IP address like 192.168.1.100
  port?: number;
  speedIps: number; // Speed in inches per second
  darkness: number; // Darkness energy 1-30
  widthMm: number;
  heightMm: number;
  mediaType: 'gap' | 'continuous' | 'black_mark';
  calibrationOffsetMm: { x: number; y: number };
  status: 'online' | 'offline' | 'error';
  statusMessage?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  details: string;
  workstation: string;
}

export interface RMA {
  id: string;
  orderId: string;
  sku: string;
  customerName: string;
  reasonCode: 'damaged' | 'wrong_item' | 'defective' | 'no_longer_needed';
  conditionLogging: string;
  status: 'Quarantined' | 'Restocked' | 'Scrapped';
  dateCreated: string;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  location: string;
}

export interface PrintJobLog {
  id: string;
  timestamp: string;
  templateName: string;
  templateType: string;
  printerName: string;
  status: 'queued' | 'printing' | 'completed' | 'failed';
  errorMessage?: string;
  copies: number;
  variables: Record<string, string>;
  rawCode?: string;
}

