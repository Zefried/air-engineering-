import * as XLSX from 'xlsx';
import type { StockReportItem, StockReportKPIs } from '../api/stockReportApi';

/**
 * Exports complete stock inventory records to formatted Excel (.xlsx)
 */
export const exportStockReportToExcel = (
  items: StockReportItem[],
  kpis?: StockReportKPIs,
  filenamePrefix = 'Complete_Stock_Report'
) => {
  if (!items || items.length === 0) {
    alert('No stock items to export.');
    return;
  }

  // Map rows for the spreadsheet
  const rows = items.map((item, index) => {
    const statusLabel =
      item.status === 'out_of_stock'
        ? 'OUT OF STOCK'
        : item.status === 'low_stock'
        ? 'LOW STOCK'
        : 'IN STOCK';

    const projectsList =
      item.impacted_projects && item.impacted_projects.length > 0
        ? item.impacted_projects.map((p) => p.name).join(', ')
        : 'Main Warehouse';

    return {
      'S.No': index + 1,
      'SKU Code': item.sku || 'N/A',
      'Material / Product': item.product_name,
      'Brand': item.brand || '-',
      'Variant / Size': item.size_label || 'Standard',
      'Category': item.category_name,
      'Current Stock': item.stock,
      'UOM': item.uom,
      'Min Threshold': item.min_threshold,
      'Unit Cost (₹)': item.unit_cost,
      'Total Value (₹)': item.valuation,
      'Stock Status': statusLabel,
      'Impacted Sites / Projects': projectsList,
      'Suggested Reorder Qty': item.reorder?.recommended_qty || 0,
      'Est. Reorder Cost (₹)': item.reorder?.estimated_cost || 0,
    };
  });

  // Append summary row if KPIs provided
  if (kpis) {
    rows.push({
      'S.No': null as any,
      'SKU Code': 'TOTALS',
      'Material / Product': `Valuation: ₹${kpis.total_valuation.toLocaleString('en-IN')}`,
      'Brand': '',
      'Variant / Size': '',
      'Category': `${kpis.total_items} items total`,
      'Current Stock': kpis.total_stock_qty,
      'UOM': 'Units',
      'Min Threshold': null as any,
      'Unit Cost (₹)': null as any,
      'Total Value (₹)': kpis.total_valuation,
      'Stock Status': `In-Stock: ${kpis.in_stock_count} | Low: ${kpis.low_stock_count} | Out: ${kpis.out_of_stock_count}`,
      'Impacted Sites / Projects': '',
      'Suggested Reorder Qty': null as any,
      'Est. Reorder Cost (₹)': kpis.total_reorder_cost,
    });
  }

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Set column widths for readability in Excel
  const columnWidths = [
    { wch: 6 },  // S.No
    { wch: 14 }, // SKU Code
    { wch: 28 }, // Material / Product
    { wch: 16 }, // Brand
    { wch: 18 }, // Variant / Size
    { wch: 20 }, // Category
    { wch: 14 }, // Current Stock
    { wch: 10 }, // UOM
    { wch: 14 }, // Min Threshold
    { wch: 14 }, // Unit Cost
    { wch: 16 }, // Total Value
    { wch: 16 }, // Stock Status
    { wch: 32 }, // Impacted Sites / Projects
    { wch: 22 }, // Suggested Reorder Qty
    { wch: 22 }, // Est. Reorder Cost
  ];
  worksheet['!cols'] = columnWidths;

  // Create workbook and append sheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Complete Stock');

  // Trigger download
  const dateStr = new Date().toISOString().split('T')[0];
  const finalFileName = `${filenamePrefix}_${dateStr}.xlsx`;
  XLSX.writeFile(workbook, finalFileName);
};

/**
 * Generic CSV Exporter with UTF-8 BOM so Excel opens INR (₹) cleanly
 */
export const exportRowsToCsv = (
  rows: Record<string, unknown>[],
  filename: string
) => {
  if (!rows || rows.length === 0) {
    alert('No records found for the selected date range.');
    return;
  }

  const headers = Object.keys(rows[0]);
  const escapeCsv = (val: unknown) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) => headers.map((h) => escapeCsv(row[h])).join(',')),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Multi-sheet Excel (.xlsx) Workbook for Material Movements + Current Stock
 */
export const exportMaterialWorkbook = (
  movementRows: Record<string, unknown>[],
  snapshotRows: Record<string, unknown>[],
  startDate: string,
  endDate: string
) => {
  const wb = XLSX.utils.book_new();
  const wsMovements = XLSX.utils.json_to_sheet(
    movementRows.length > 0 ? movementRows : [{ Notice: 'No material movements in selected date range' }]
  );
  const wsSnapshot = XLSX.utils.json_to_sheet(
    snapshotRows.length > 0 ? snapshotRows : [{ Notice: 'No stock items' }]
  );

  XLSX.utils.book_append_sheet(wb, wsMovements, 'Material Movements');
  XLSX.utils.book_append_sheet(wb, wsSnapshot, 'Current Stock Snapshot');
  XLSX.writeFile(wb, `Material_Report_${startDate}_to_${endDate}.xlsx`);
};

/**
 * Multi-sheet Excel (.xlsx) Workbook for Tool Journeys + Current Fleet Snapshot
 */
export const exportToolWorkbook = (
  journeyRows: Record<string, unknown>[],
  fleetRows: Record<string, unknown>[],
  startDate: string,
  endDate: string
) => {
  const wb = XLSX.utils.book_new();
  const wsJourneys = XLSX.utils.json_to_sheet(
    journeyRows.length > 0 ? journeyRows : [{ Notice: 'No tool events in selected date range' }]
  );
  const wsFleet = XLSX.utils.json_to_sheet(
    fleetRows.length > 0 ? fleetRows : [{ Notice: 'No tools in fleet' }]
  );

  XLSX.utils.book_append_sheet(wb, wsJourneys, 'Tool Journey Log');
  XLSX.utils.book_append_sheet(wb, wsFleet, 'Tool Fleet Snapshot');
  XLSX.writeFile(wb, `Tool_Report_${startDate}_to_${endDate}.xlsx`);
};
