import React, { useState, useEffect, useCallback } from 'react';
import {
  Package,
  Download,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  TrendingUp,
  Boxes,
  ShieldAlert,
  Building2,
} from 'lucide-react';
import {
  stockReportApi,
  type StockReportItem,
  type StockReportKPIs,
} from '../../api/stockReportApi';
import { exportStockReportToExcel } from '../../utils/excelExport';
import { ReportNavTabs } from './Components/ReportNavTabs';
import './Styles/StockReport.css';

export const StockReportPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusTab, setStatusTab] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [kpis, setKpis] = useState<StockReportKPIs>({
    total_items: 0,
    total_stock_qty: 0,
    total_valuation: 0,
    in_stock_count: 0,
    low_stock_count: 0,
    out_of_stock_count: 0,
    needs_attention_count: 0,
    total_reorder_cost: 0,
    impacted_projects_count: 0,
  });
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [items, setItems] = useState<StockReportItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await stockReportApi.getSummary({
        category_id: selectedCategory !== 'all' ? selectedCategory : undefined,
        status: statusTab !== 'all' ? statusTab : undefined,
        search: searchQuery.trim() ? searchQuery.trim() : undefined,
      });

      if (res.status) {
        setKpis(res.kpis);
        setCategories(res.categories || []);
        setItems(res.items || []);
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to load complete stock inventory.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, statusTab, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatINR = (val: number) => {
    return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const handleExportExcel = () => {
    exportStockReportToExcel(items, kpis, `Stock_Inventory_Report_${statusTab}`);
  };

  return (
    <div className="stock-report-container">
      {/* Ambient Atmospheric Top Glow */}
      <div className="stock-top-ambient" />

      {/* QUICK REPORT SWITCHER NAV TABS */}
      <ReportNavTabs />

      {/* HEADER ROW WITH DOWNLOAD EXCEL BUTTON */}
      <div className="stock-header-row">
        <div className="stock-title-wrap">
          <div className="stock-icon-wrap">
            <Boxes size={22} />
          </div>
          <div>
            <h1 className="stock-title">Complete Stock Report</h1>
            <p className="stock-subtitle">
              Live inventory valuations, safety stock thresholds, and warehouse asset ledger
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={loadData}
            type="button"
            className="stock-status-pill"
            style={{ padding: '9px 12px', background: '#f8fafc', border: '1px solid #cbd5e1' }}
            title="Refresh Stock Data"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportExcel}
            type="button"
            className="stock-export-btn"
            title="Export full inventory report to Microsoft Excel (.xlsx)"
          >
            <Download size={15} />
            <span>Download Excel</span>
          </button>
        </div>
      </div>

      {/* 2x2 EXECUTIVE KPI GRID */}
      <div className="stock-kpi-grid">
        <div className="stock-kpi-card highlight">
          <div className="stock-kpi-header">
            <span className="stock-kpi-label">Total Valuation</span>
            <div className="stock-kpi-icon" style={{ background: '#dcfce7', color: '#16a34a' }}>
              <TrendingUp size={14} />
            </div>
          </div>
          <div className="stock-kpi-value emerald">{formatINR(kpis.total_valuation)}</div>
          <span className="stock-kpi-sub">{kpis.total_stock_qty.toLocaleString()} units stored</span>
        </div>

        <div className="stock-kpi-card">
          <div className="stock-kpi-header">
            <span className="stock-kpi-label">Tracked SKUs</span>
            <div className="stock-kpi-icon" style={{ background: '#ede9fe', color: '#7c3aed' }}>
              <Package size={14} />
            </div>
          </div>
          <div className="stock-kpi-value">{kpis.total_items} Items</div>
          <span className="stock-kpi-sub">Across {categories.length} categories</span>
        </div>

        <div className="stock-kpi-card">
          <div className="stock-kpi-header">
            <span className="stock-kpi-label">Healthy Stock</span>
            <div className="stock-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
              <CheckCircle2 size={14} />
            </div>
          </div>
          <div className="stock-kpi-value emerald">{kpis.in_stock_count} SKUs</div>
          <span className="stock-kpi-sub">Above safety threshold</span>
        </div>

        <div className="stock-kpi-card warning">
          <div className="stock-kpi-header">
            <span className="stock-kpi-label">Needs Reorder</span>
            <div className="stock-kpi-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
              <ShieldAlert size={14} />
            </div>
          </div>
          <div className="stock-kpi-value amber">{kpis.needs_attention_count} SKUs</div>
          <span className="stock-kpi-sub">
            {kpis.out_of_stock_count} stockout • {kpis.low_stock_count} low
          </span>
        </div>
      </div>

      {/* FILTER & SEARCH CONTROL BOX */}
      <div className="stock-filter-box">
        {/* Real-time Search */}
        <div className="stock-search-wrap">
          <Search size={16} color="#64748b" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search material, SKU code, brand, or size..."
            className="stock-search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              type="button"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0 }}
            >
              <XCircle size={15} />
            </button>
          )}
        </div>

        {/* Status Segmented Pills */}
        <div className="stock-status-tabs">
          <button
            type="button"
            className={`stock-status-pill ${statusTab === 'all' ? 'active' : ''}`}
            onClick={() => setStatusTab('all')}
          >
            All Stock ({kpis.total_items})
          </button>
          <button
            type="button"
            className={`stock-status-pill ${statusTab === 'in_stock' ? 'active emerald' : ''}`}
            onClick={() => setStatusTab('in_stock')}
          >
            <CheckCircle2 size={12} />
            In Stock ({kpis.in_stock_count})
          </button>
          <button
            type="button"
            className={`stock-status-pill ${statusTab === 'low_stock' ? 'active amber' : ''}`}
            onClick={() => setStatusTab('low_stock')}
          >
            <AlertTriangle size={12} />
            Low Stock ({kpis.low_stock_count})
          </button>
          <button
            type="button"
            className={`stock-status-pill ${statusTab === 'out_of_stock' ? 'active rose' : ''}`}
            onClick={() => setStatusTab('out_of_stock')}
          >
            <XCircle size={12} />
            Out of Stock ({kpis.out_of_stock_count})
          </button>
        </div>

        {/* Category Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Package size={15} color="#64748b" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="stock-category-dropdown"
          >
            <option value="all">All Material Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {errorMsg && (
        <div
          style={{
            background: '#fff1f2',
            border: '1px solid #fecdd3',
            color: '#be123c',
            borderRadius: 10,
            padding: '10px 14px',
            fontSize: 12,
            marginBottom: 14,
            fontWeight: 600,
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* ITEMS LIST */}
      {loading ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '48px 16px',
            color: '#64748b',
            gap: 12,
          }}
        >
          <RefreshCw size={28} className="animate-spin" color="#059669" />
          <span style={{ fontSize: 13, fontWeight: 600 }}>Loading inventory valuation and stock levels...</span>
        </div>
      ) : items.length === 0 ? (
        <div
          style={{
            background: '#ffffff',
            borderRadius: 14,
            border: '1px solid #e2e8f0',
            padding: '48px 20px',
            textAlign: 'center',
            color: '#64748b',
          }}
        >
          <Package size={36} color="#cbd5e1" style={{ margin: '0 auto 10px auto' }} />
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#334155', margin: '0 0 4px 0' }}>
            No Stock Items Found
          </h3>
          <p style={{ fontSize: 12, margin: 0 }}>
            {searchQuery
              ? `No stock records match "${searchQuery}". Try clearing search filter.`
              : 'No items found matching the selected category and stock filter.'}
          </p>
        </div>
      ) : (
        <div className="stock-items-list">
          {items.map((item) => {
            const isOutOfStock = item.status === 'out_of_stock';
            const isLowStock = item.status === 'low_stock';
            const statusLabel = isOutOfStock
              ? 'Stockout'
              : isLowStock
              ? 'Low Stock'
              : 'In Stock';

            const statusClass = isOutOfStock
              ? 'out_of_stock'
              : isLowStock
              ? 'low_stock'
              : 'in_stock';

            // Calculate gauge percent (clamped between 5% and 100% for visual feedback)
            const gaugePercent = isOutOfStock
              ? 0
              : Math.min(100, Math.max(8, item.safety_ratio));

            return (
              <div key={item.id} className="stock-item-card">
                {/* TOP META ROW */}
                <div className="stock-card-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="stock-sku-badge">{item.sku || `ITEM-${item.id}`}</span>
                    <span className="stock-category-pill">{item.category_name}</span>
                  </div>

                  <span className={`stock-status-badge ${statusClass}`}>
                    {isOutOfStock ? (
                      <XCircle size={11} />
                    ) : isLowStock ? (
                      <AlertTriangle size={11} />
                    ) : (
                      <CheckCircle2 size={11} />
                    )}
                    {statusLabel}
                  </span>
                </div>

                {/* ITEM TITLE & BRAND */}
                <div className="stock-item-info">
                  <h3 className="stock-item-name">
                    {item.product_name}
                    {item.size_label && (
                      <span style={{ color: '#475569', fontWeight: 600 }}> • {item.size_label}</span>
                    )}
                  </h3>
                  {item.brand && (
                    <div className="stock-item-meta">
                      <span>Brand: {item.brand}</span>
                    </div>
                  )}
                </div>

                {/* STOCK LEVEL PROGRESS BAR GAUGE */}
                <div className="stock-gauge-box">
                  <div className="stock-gauge-label-row">
                    <span>Stock Level</span>
                    <span>
                      {item.stock} / {item.min_threshold * 2} {item.uom}
                    </span>
                  </div>
                  <div className="stock-gauge-track">
                    <div
                      className={`stock-gauge-bar ${statusClass}`}
                      style={{ width: `${gaugePercent}%` }}
                    />
                  </div>
                </div>

                {/* 2x2 METRICS BOX */}
                <div className="stock-data-grid">
                  <div className="stock-data-cell">
                    <span className="stock-data-cell-label">Current Stock</span>
                    <span
                      className="stock-data-cell-value"
                      style={{ color: isOutOfStock ? '#e11d48' : isLowStock ? '#d97706' : '#059669' }}
                    >
                      {item.stock} {item.uom}
                    </span>
                  </div>

                  <div className="stock-data-cell">
                    <span className="stock-data-cell-label">Safety Minimum</span>
                    <span className="stock-data-cell-value">
                      {item.min_threshold} {item.uom}
                    </span>
                  </div>

                  <div className="stock-data-cell">
                    <span className="stock-data-cell-label">Unit Cost</span>
                    <span className="stock-data-cell-value">{formatINR(item.unit_cost)}</span>
                  </div>

                  <div className="stock-data-cell">
                    <span className="stock-data-cell-label">Valuation</span>
                    <span className="stock-data-cell-value highlight">{formatINR(item.valuation)}</span>
                  </div>
                </div>

                {/* REORDER ADVICE (IF LOW OR OUT OF STOCK) */}
                {(isLowStock || isOutOfStock) && item.reorder && (
                  <div className="stock-reorder-banner">
                    <span>
                      Suggested Reorder: +{item.reorder.recommended_qty} {item.uom}
                    </span>
                    <span>Est: {formatINR(item.reorder.estimated_cost)}</span>
                  </div>
                )}

                {/* ASSOCIATED SITES / PROJECTS */}
                {item.impacted_projects && item.impacted_projects.length > 0 && (
                  <div className="stock-projects-wrap">
                    <Building2 size={12} color="#8b5cf6" />
                    <span>Used in:</span>
                    {item.impacted_projects.map((proj) => (
                      <span key={proj.id} className="stock-project-tag">
                        {proj.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StockReportPage;
