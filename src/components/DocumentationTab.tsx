/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BookOpen, Database, HelpCircle, GitFork, UserCheck, Terminal } from "lucide-react";
import { useState } from "react";

export default function DocumentationTab() {
  const [activeSpec, setActiveSpec] = useState<'functional' | 'database' | 'architecture' | 'journeys' | 'printers'>('functional');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-slate-800" id="docs-tab-container">
      
      {/* Navigation list left (3 Columns) */}
      <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-2 h-[75vh] overflow-y-auto">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Architect Deliverables</h2>
        
        <button
          onClick={() => setActiveSpec('functional')}
          className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition ${activeSpec === 'functional' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Functional Specification</span>
        </button>

        <button
          onClick={() => setActiveSpec('database')}
          className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition ${activeSpec === 'database' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}
        >
          <Database className="h-4 w-4" />
          <span>PostgreSQL Data Model</span>
        </button>

        <button
          onClick={() => setActiveSpec('architecture')}
          className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition ${activeSpec === 'architecture' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}
        >
          <GitFork className="h-4 w-4" />
          <span>System Architecture</span>
        </button>

        <button
          onClick={() => setActiveSpec('journeys')}
          className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition ${activeSpec === 'journeys' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}
        >
          <UserCheck className="h-4 w-4" />
          <span>End-to-End User Journeys</span>
        </button>

        <button
          onClick={() => setActiveSpec('printers')}
          className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition ${activeSpec === 'printers' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>Printers Scenarios & Guides</span>
        </button>
      </div>

      {/* Structured Document contents (9 Columns) */}
      <div className="lg:col-span-9 bg-white rounded-xl border border-slate-200 shadow-sm p-6 overflow-y-auto h-[75vh] prose max-w-none text-slate-800">
        
        {/* FUNCTIONAL SPECIFICATIONS */}
        {activeSpec === 'functional' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold font-sans text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              <span>AFour SLP System: Structured Functional Specification</span>
            </h1>

            <div className="text-xs space-y-4 leading-relaxed text-slate-600">
              <h2 className="text-sm font-bold text-slate-800">1. Overview & System Intent</h2>
              <p>
                The <strong>AFour SLP System</strong> (Supply Chain, Logistics, & Label Printing) is a desktop-first, highly integrated solution designed to manage e-commerce fulfillment and professional media generation. Modeled directly on the visual and transactional paradigms of <strong>NiceLabel</strong>, the system bridges web order intake with on-the-ground hardware execution.
              </p>

              <h2 className="text-sm font-bold text-slate-800">2. Supply Chain & Operations Engine</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Order Intake & Webhooks:</strong> REST APIs listen for shop-channel triggers (e.g. Shopify, WooCommerce, Custom Node.js backends). Orders map directly to six strict states: <em>Pending, Allocated, Packed, Shipped, Delivered, Canceled, and Returned</em>.
                </li>
                <li>
                  <strong>SLA Performance Trackers:</strong> Real-time calculators monitor elapsed hours against dynamic order-weight and service thresholds (12-hour or 24-hour limits). Visual alarms flag breaches to pack station supervisors.
                </li>
                <li>
                  <strong>Fulfillment Picking waves:</strong> Grouping rules support Batch, Wave, and Single order routing layouts. Optimizations guide picker pathing along warehouse coordinates (Bins e.g. <code>A-04-12</code>).
                </li>
                <li>
                  <strong>Barcoded Packing station validation:</strong> Integrated validation mandates zero-discrepancy packaging checks. Items are validated by physical GTIN scans. Swaps or overpacks trigger logical halts.
                </li>
              </ul>

              <h2 className="text-sm font-bold text-slate-800">3. NiceLabel-Style Template Designer Concepts</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>WYSIWYG Layout Canvas:</strong> A design board based on real media sizes in metric millimeters. Supports orientation toggles (portrait, landscape) and dpi scaling density parameters.
                </li>
                <li>
                  <strong>Variable bindings:</strong> Element placeholders bind to ERP data layers. At print run-time, bound variables (e.g., <code>{`{tracking_no}`}</code>, <code>{`{customer_name}`}</code>) are replaced with active transaction details.
                </li>
                <li>
                  <strong>Smart Print Form procedure:</strong> Restricts manual operators to a structured, foolproof entry panel. Input prompts guide variable overrides, print copies, repeat sets, and hardware energy darknesses.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* POSTGRESQL DATA MODEL OUTLINE */}
        {activeSpec === 'database' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold font-sans text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
              <Database className="h-5 w-5 text-indigo-600" />
              <span>Relational PostgreSQL / SQL Server Schema Diagram</span>
            </h1>

            <div className="text-xs space-y-4 leading-relaxed text-slate-600">
              <p>The application is designed to bind cleanly to relational storage. Here is the ready-to-implement DDL schema block representation:</p>
              
              <pre className="bg-slate-900 text-slate-200 p-4 rounded-lg font-mono text-[10px] overflow-x-auto leading-relaxed">
{`-- Core Warehouses Table
CREATE TABLE warehouses (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(30) UNIQUE NOT NULL,
    location TEXT
);

-- SKU Master Table
CREATE TABLE skus (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    variant VARCHAR(100),
    barcode VARCHAR(100) UNIQUE NOT NULL,
    hs_code VARCHAR(30),
    lot_expiry VARCHAR(50),
    brand VARCHAR(100),
    vendor VARCHAR(100),
    category VARCHAR(100),
    stock_level INT DEFAULT 0,
    safety_threshold INT DEFAULT 10,
    bin_location VARCHAR(50),
    warehouse_id VARCHAR(50) REFERENCES warehouses(id)
);

-- Orders Master
CREATE TABLE orders (
    id VARCHAR(100) PRIMARY KEY,
    website_order_id VARCHAR(100) UNIQUE,
    customer_name VARCHAR(150) NOT NULL,
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) CHECK (status IN ('Pending', 'Allocated', 'Packed', 'Shipped', 'Delivered', 'Canceled', 'Returned')),
    total_amount DECIMAL(12,2) DEFAULT 0.00,
    tracking_number VARCHAR(100),
    carrier VARCHAR(100),
    shipping_service VARCHAR(100),
    warehouse_id VARCHAR(50) REFERENCES warehouses(id),
    sla_limit_hours INT DEFAULT 12,
    weight_kg DECIMAL(6,2) DEFAULT 1.00
);

-- Label Templates Master
CREATE TABLE label_templates (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    type VARCHAR(30) CHECK (type IN ('shipping', 'product', 'pallet', 'internal')),
    width_mm DECIMAL(6,2) NOT NULL,
    height_mm DECIMAL(6,2) NOT NULL,
    dpi INT NOT NULL DEFAULT 203,
    orientation VARCHAR(20) CHECK (orientation IN ('portrait', 'landscape')),
    media_type VARCHAR(30) CHECK (media_type IN ('gap', 'continuous', 'black_mark')),
    gap_mm DECIMAL(4,2) DEFAULT 3.00,
    elements JSONB NOT NULL, -- Nested WYSIWYG elements array
    version INT DEFAULT 1,
    last_modified_by VARCHAR(100),
    last_modified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}
              </pre>
            </div>
          </div>
        )}

        {/* SYSTEM ARCHITECTURE TEXTUAL DIAGRAM */}
        {activeSpec === 'architecture' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold font-sans text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
              <GitFork className="h-5 w-5 text-indigo-600" />
              <span>High-Level Architecture Description</span>
            </h1>

            <div className="text-xs space-y-4 leading-relaxed text-slate-600">
              <p>The system is constructed as a 3-Tier Enterprise application optimized for high-performance and zero-latency hardware communication:</p>
              
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-[11px] leading-relaxed text-slate-700">
                <div className="font-bold text-slate-900 mb-1">=== LAYER OVERVIEWS ===</div>
                <div className="pl-4">
                  <strong>1. Presentation Layer (Vite React Client Shell)</strong><br />
                  - HTML5 Visual WYSIWYG Designer Engine (Rendered to millimeter grid scaling)<br />
                  - Live Supply Chain Dashboard (Websockets or long-polling update handlers)<br />
                  - Laser Scanning Validation Module (Binds to hardware keyboard-wedge barcodes)<br /><br />

                  <strong>2. Core Service Layer (Node.js/Express Middleware)</strong><br />
                  - Template Compiler: Converted designer coordinates block to native print languages (ZPL-II/EPL)<br />
                  - Inventory & Logistics Controllers: Executes inventory deductions and rate shopping API proxying<br />
                  - Webhook Handler: Process inbound XML/JSON payloads from marketplaces securely<br /><br />

                  <strong>3. Database & Device Communication Layer</strong><br />
                  - Relational Store: File database syncing to SQLite/CJS schemas<br />
                  - Hardware Communication: Direct USB raw serial feeds or TCP/IP Socket 9100 Raw Transmissions<br />
                </div>
              </div>

              <h2 className="text-sm font-bold text-slate-800">Integration Interaction Topology:</h2>
              <pre className="bg-slate-900 text-emerald-400 p-4 rounded-lg font-mono text-[10px] overflow-x-auto leading-normal">
{`[Web Marketplace (Shopify)] --- (HTTPS Webhook) ---> [Express Inbound Port 3000]
                                                            |
                                                   [Reads/Appends SQLite]
                                                            |
[Vite UI Pack Station] <--- (Dynamic REST API) -------+-----+--- (Template designer saves JSON)
       |
  (Operator scans barcode)
       |
[Compiles Coordinates to Raw ZPL]
       |
       +---> [DIRECT COMMUNICATOR RAW SERIAL PORT] ---> [Zebra ZT411 thermal thermal head]`}
              </pre>
            </div>
          </div>
        )}

        {/* USER JOURNEYS */}
        {activeSpec === 'journeys' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold font-sans text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
              <UserCheck className="h-5 w-5 text-indigo-600" />
              <span>Real-World End-to-End User Journeys</span>
            </h1>

            <div className="text-xs space-y-4 leading-relaxed text-slate-600">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Journey 1: Order Intake, Validation, and Auto-Print Labels</h2>
                <ol className="list-decimal pl-4 space-y-1.5 text-slate-600">
                  <li><strong>Intake:</strong> Customer completes checkout on the website. Shopify triggers an API webhook. Express server parses the payload and logs order <code>ORD-82731</code> into pending list.</li>
                  <li><strong>Allocation:</strong> Inventory coordinator clicks "Allocate Stocks" on dashboard, deducting stock from SKU-IPH15-BLK inside Dhaka Tejgaon bin <code>A-04-12</code>.</li>
                  <li><strong>Pick Wave:</strong> Picking list is compiled. Picker retrieves the iPhone from <code>A-04-12</code> and delivers it to Packing Station 3.</li>
                  <li><strong>Verification:</strong> Packing Operator scans packing slip. Operator uses barcode gun to scan the iPhone (<code>194253908124</code>). System registers match and highlights row green.</li>
                  <li><strong>Seal & Auto-Print:</strong> Operator seals box and presses "Seal Box". The system locks the packed state, generates tracking <code>TRK-DHL-90821</code>, compiles shipping template <code>TMP-SHIP-01</code>, and automatically commands Zebra ZT411 to print standard ZPL shipping label immediately.</li>
                </ol>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Journey 2: SKU Creation, WYSIWYG Template design, and Release</h2>
                <ol className="list-decimal pl-4 space-y-1.5 text-slate-600">
                  <li><strong>Product Update:</strong> Warehouse inventory manager updates product specifications on Master SKU tab, adding variant dimensions and UPC GTIN barcodes.</li>
                  <li><strong>Layout designer:</strong> Designer opens WYSIWYG Template Designer tab, and selects "Product SKU Label 2x1" as starting framework.</li>
                  <li><strong>Drag Element:</strong> Manager adds Text Element, centers position coordinates, and selects "Dynamic Variables Link" to <code>{`{sku_name}`}</code>.</li>
                  <li><strong>Add Barcode:</strong> Manager adds barcode element, sets code-symbology to <code>CODE128</code>, and binds variable value to <code>{`{sku_barcode}`}</code>.</li>
                  <li><strong>Release:</strong> Designer clicks "Commit Code" to save version to Express. Opens the "NiceLabel Smart Print Form", selects printer TSC DA210, fills test variables, runs a successful "Test Print" (verifying ZPL stream syntax), and approves template for automated packing line use.</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* PRINTER SCENARIOS & TROUBLESHOOTING */}
        {activeSpec === 'printers' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold font-sans text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
              <HelpCircle className="h-5 w-5 text-indigo-600" />
              <span>Thermal Printer Test Scenarios & Troubleshooting Guides</span>
            </h1>

            <div className="text-xs space-y-4 leading-relaxed text-slate-600">
              <h2 className="text-sm font-bold text-slate-800">1. Key Test Scenarios</h2>
              <div className="space-y-3">
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                  <span className="font-bold text-slate-800 block">Scenario A: Zebra Industrial (ZPL-II Stream)</span>
                  <p className="mt-1 text-slate-600">Ensure the WYSIWYG layout aligns on ZT411 with 203 DPI. Test print must output raw <code>^XA ... ^XZ</code> commands. Test gap photo-sensors to align labels cleanly between gaps.</p>
                </div>
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                  <span className="font-bold text-slate-800 block">Scenario B: TSC Desktop (EPL / TSC Standard)</span>
                  <p className="mt-1 text-slate-600">Verify smaller product labels (2x1 inch) fit media. Heat darkness slider is calibrated to 12. Confirm barcodes do not bleed and are scannable by low-cost laser CCD readers.</p>
                </div>
              </div>

              <h2 className="text-sm font-bold text-slate-800">2. Active Thermal Hardware Troubleshooting Guide</h2>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-500 font-bold border-b border-slate-200 uppercase text-[10px]">
                    <th className="p-3">Symptom</th>
                    <th className="p-3">Root Cause</th>
                    <th className="p-3">Corrective Engineering Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr>
                    <td className="p-3 font-semibold text-slate-800">Barcodes fade/will not scan</td>
                    <td className="p-3">Incorrect thermal transfer heat energy or low head darkness.</td>
                    <td className="p-3 font-medium">Open NiceLabel Print Form, slide Darkness calibration to 18-22 range. Clean printhead using isopropyl swabs.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-800">Printer slips alignment or prints blank rows</td>
                    <td className="p-3">Media sensor is misaligned, or calibration has drifted.</td>
                    <td className="p-3 font-medium">Click "Auto Calibrate Sensor" on Printer Config page to command the printer to feed tape and recalibrate gap height.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-800">Driver connection fails with error state</td>
                    <td className="p-3">COM port conflict, or network TCP Socket 9100 is blocked.</td>
                    <td className="p-3 font-medium">Verify USB cable is active in COM3/USB001. Check firewall settings for direct network thermal printers.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
