import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Download,
  FileSpreadsheet,
  Boxes,
  Wrench,
  RefreshCw,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  exportReportApi,
  type MaterialExportResponse,
  type ToolExportResponse,
} from '../../api/exportReportApi';
import { projectsApi, type ProjectItem } from '../../api/projectsApi';
import {
  exportRowsToCsv,
  exportMaterialWorkbook,
  exportToolWorkbook,
} from '../../utils/excelExport';
import './Styles/DownloadReport.css';

interface DownloadReportPageProps {
  reportType: 'material' | 'tool';
}

export const DownloadReportPage: React.FC<DownloadReportPageProps> = ({ reportType }) => {
  const navigate = useNavigate();

  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [projectId, setProjectId] = useState<string>('all');
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [materialResult, setMaterialResult] = useState<MaterialExportResponse | null>(null);
  const [toolResult, setToolResult] = useState<ToolExportResponse | null>(null);

  // Reset generated data when switching between Material & Tool report
  useEffect(() => {
    setMaterialResult(null);
    setToolResult(null);
    setErrorMsg(null);
  }, [reportType]);

  // Load projects list for Material Report filter
  useEffect(() => {
    if (reportType !== 'material') return;
    projectsApi
      .getAll()
      .then((res) => {
        if (res.status && res.data) {
          setProjects(res.data);
        }
      })
      .catch(() => {});
  }, [reportType]);

  const applyPreset = (preset: 'today' | 'week' | 'month' | '30days') => {
    const today = new Date();
    const fmt = (d: Date) => d.toISOString().split('T')[0];

    if (preset === 'today') {
      const s = fmt(today);
      setStartDate(s);
      setEndDate(s);
    } else if (preset === 'week') {
      const start = new Date(today);
      start.setDate(today.getDate() - 6);
      setStartDate(fmt(start));
      setEndDate(fmt(today));
    } else if (preset === 'month') {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      setStartDate(fmt(start));
      setEndDate(fmt(today));
    } else {
      const start = new Date(today);
      start.setDate(today.getDate() - 29);
      setStartDate(fmt(start));
      setEndDate(fmt(today));
    }
    setMaterialResult(null);
    setToolResult(null);
    setErrorMsg(null);
  };

  const isDateRangeValid = Boolean(startDate && endDate && startDate <= endDate);

  const handleGenerate = async () => {
    if (!isDateRangeValid) return;
    setLoading(true);
    setErrorMsg(null);
    setMaterialResult(null);
    setToolResult(null);

    try {
      if (reportType === 'material') {
        const res = await exportReportApi.getMaterialReport({
          start_date: startDate,
          end_date: endDate,
          project_id: projectId !== 'all' ? projectId : undefined,
        });
        setMaterialResult(res);
      } else {
        const res = await exportReportApi.getToolReport({
          start_date: startDate,
          end_date: endDate,
        });
        setToolResult(res);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to generate report. Please try again.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    if (reportType === 'material' && materialResult) {
      const rows = materialResult.movements.map((m, idx) => ({
        'S.No': idx + 1,
        'Date': m.date,
        'Txn Code': m.transaction_code,
        'Project Code': m.project_code,
        'Project Name': m.project_name,
        'SKU': m.sku,
        'Material': m.product_name,
        'Size / Variant': m.size_label,
        'Category': m.category_name,
        'Movement Type': m.type,
        'Quantity': m.quantity,
        'Damaged Qty': m.damaged_quantity,
        'UOM': m.uom,
        'Pre-Stock': m.pre_stock,
        'Post-Stock': m.post_stock,
        'Worker': m.worker_name,
        'Logged By': m.logged_by,
        'Reversed': m.is_reversed ? 'YES' : 'NO',
        'Notes': m.notes,
      }));
      exportRowsToCsv(rows, `Material_Report_${startDate}_to_${endDate}`);
    } else if (reportType === 'tool' && toolResult) {
      const rows = toolResult.journeys.map((j, idx) => ({
        'S.No': idx + 1,
        'Date / Time': j.date,
        'Tool Code': j.tool_code,
        'Tool Name': j.tool_name,
        'Category': j.category,
        'Event Type': j.event_type,
        'Title': j.title,
        'Worker': j.worker_name,
        'Project': j.project_name,
        'Condition Before': j.condition_before,
        'Condition After': j.condition_after,
        'Handled By': j.handled_by,
        'Notes': j.notes,
      }));
      exportRowsToCsv(rows, `Tool_Report_${startDate}_to_${endDate}`);
    }
  };

  const handleDownloadXlsx = () => {
    if (reportType === 'material' && materialResult) {
      const movementRows = materialResult.movements.map((m, idx) => ({
        'S.No': idx + 1,
        'Date': m.date,
        'Txn Code': m.transaction_code,
        'Project': m.project_name,
        'SKU': m.sku,
        'Material': m.product_name,
        'Variant': m.size_label,
        'Type': m.type,
        'Qty': m.quantity,
        'Damaged Qty': m.damaged_quantity,
        'UOM': m.uom,
        'Pre-Stock': m.pre_stock,
        'Post-Stock': m.post_stock,
        'Worker': m.worker_name,
        'Reversed': m.is_reversed ? 'YES' : 'NO',
      }));
      const snapshotRows = materialResult.stock_snapshot.map((s, idx) => ({
        'S.No': idx + 1,
        'SKU': s.sku,
        'Material': s.product_name,
        'Brand': s.brand,
        'Variant': s.size_label,
        'Category': s.category_name,
        'Current Stock': s.stock,
        'Min Threshold': s.min_threshold,
        'UOM': s.uom,
        'Unit Cost (₹)': s.unit_cost,
        'Total Value (₹)': s.valuation,
        'Status': s.status,
      }));
      exportMaterialWorkbook(movementRows, snapshotRows, startDate, endDate);
    } else if (reportType === 'tool' && toolResult) {
      const journeyRows = toolResult.journeys.map((j, idx) => ({
        'S.No': idx + 1,
        'Date / Time': j.date,
        'Tool Code': j.tool_code,
        'Tool Name': j.tool_name,
        'Event': j.event_type,
        'Worker': j.worker_name,
        'Project': j.project_name,
        'Condition Before': j.condition_before,
        'Condition After': j.condition_after,
        'Notes': j.notes,
      }));
      const fleetRows = toolResult.fleet_snapshot.map((f, idx) => ({
        'S.No': idx + 1,
        'Tool Code': f.tool_code,
        'Name': f.name,
        'Category': f.category,
        'Brand': f.brand,
        'Status': f.status,
        'Condition': f.current_condition,
        'Assigned Worker': f.assigned_worker,
        'Assigned Project': f.assigned_project,
        'Expected Return': f.expected_return_date,
        'Overdue': f.is_overdue,
        'Purchase Cost (₹)': f.purchase_cost,
      }));
      exportToolWorkbook(journeyRows, fleetRows, startDate, endDate);
    }
  };

  const isMaterial = reportType === 'material';

  return (
    <div className="download-report-page">
      {/* Quick Switcher between Material & Tool Export */}
      <div className="download-report-switcher">
        <button
          type="button"
          className={`download-switch-pill ${isMaterial ? 'active' : ''}`}
          onClick={() => navigate('/dashboard/reports/material-export')}
        >
          <Boxes size={16} />
          <span>Download Material Report</span>
        </button>
        <button
          type="button"
          className={`download-switch-pill ${!isMaterial ? 'active' : ''}`}
          onClick={() => navigate('/dashboard/reports/tool-export')}
        >
          <Wrench size={16} />
          <span>Download Tool Report</span>
        </button>
      </div>

      <div className="download-report-card">
        {/* Card Header */}
        <div className="download-card-head">
          <div className={`download-card-icon ${reportType}`}>
            {isMaterial ? <Boxes size={22} /> : <Wrench size={22} />}
          </div>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 800, margin: 0 }}>
              {isMaterial ? 'Download Material Report' : 'Download Tool Report'}
            </h1>
            <p style={{ fontSize: 12.5, color: '#64748b', margin: '2px 0 0 0' }}>
              {isMaterial
                ? 'Export project-wise material movements & current warehouse stock'
                : 'Export tool assignment/return journey logs & current fleet status'}
            </p>
          </div>
        </div>

        {/* Step 1 Prompt */}
        <div className="download-prompt-banner">
          <Calendar size={18} color="#4338ca" style={{ flexShrink: 0 }} />
          <span>
            Please select a date range to generate your{' '}
            {isMaterial ? 'Material' : 'Tool'} report.
          </span>
        </div>

        {/* Quick Date Presets */}
        <div className="download-presets-row">
          <button type="button" className="download-preset-chip" onClick={() => applyPreset('today')}>
            Today
          </button>
          <button type="button" className="download-preset-chip" onClick={() => applyPreset('week')}>
            Last 7 Days
          </button>
          <button type="button" className="download-preset-chip" onClick={() => applyPreset('month')}>
            This Month
          </button>
          <button type="button" className="download-preset-chip" onClick={() => applyPreset('30days')}>
            Last 30 Days
          </button>
        </div>

        {/* Calendar Pickers */}
        <div className="download-date-grid">
          <div className="download-field">
            <label htmlFor="report-start-date">From Date</label>
            <input
              id="report-start-date"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setMaterialResult(null);
                setToolResult(null);
              }}
            />
          </div>

          <div className="download-field">
            <label htmlFor="report-end-date">To Date</label>
            <input
              id="report-end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => {
                setEndDate(e.target.value);
                setMaterialResult(null);
                setToolResult(null);
              }}
            />
          </div>
        </div>

        {/* Optional Project Filter for Material Report */}
        {isMaterial && (
          <div className="download-field">
            <label htmlFor="report-project-filter">Project Filter (Optional)</label>
            <select
              id="report-project-filter"
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
                setMaterialResult(null);
              }}
            >
              <option value="all">All Projects & Warehouse</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.project_code} — {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {startDate && endDate && startDate > endDate && (
          <div style={{ color: '#dc2626', fontSize: 12.5, fontWeight: 600 }}>
            &ldquo;To Date&rdquo; must be on or after &ldquo;From Date&rdquo;.
          </div>
        )}

        {/* Step 2: Generate Report Button (visible only once date range is selected) */}
        {isDateRangeValid && (
          <button
            type="button"
            className="download-generate-btn"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                <span>Generating Report...</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Generate Report</span>
              </>
            )}
          </button>
        )}

        {errorMsg && (
          <div
            style={{
              background: '#fff1f2',
              border: '1px solid #fecdd3',
              color: '#be123c',
              borderRadius: 12,
              padding: '10px 14px',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {errorMsg}
          </div>
        )}

        {/* Step 3: Ready to Download CSV / Excel */}
        {isMaterial && materialResult && (
          <div className="download-ready-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#15803d', fontWeight: 800, fontSize: 14 }}>
              <CheckCircle2 size={18} />
              <span>
                Material Report Ready ({materialResult.filters.start_date} to {materialResult.filters.end_date})
              </span>
            </div>

            <div className="download-summary-grid">
              <div className="download-summary-pill">
                <span className="download-summary-label">Movements</span>
                <span className="download-summary-val">{materialResult.summary.total_movements}</span>
              </div>
              <div className="download-summary-pill">
                <span className="download-summary-label">Net Issued</span>
                <span className="download-summary-val">{materialResult.summary.total_issued}</span>
              </div>
              <div className="download-summary-pill">
                <span className="download-summary-label">Restocked</span>
                <span className="download-summary-val">{materialResult.summary.total_restocked}</span>
              </div>
              <div className="download-summary-pill">
                <span className="download-summary-label">Projects</span>
                <span className="download-summary-val">{materialResult.summary.projects_count}</span>
              </div>
            </div>

            <div className="download-actions-row">
              <button type="button" className="btn-download-csv" onClick={handleDownloadCsv}>
                <Download size={16} />
                <span>Download CSV (.csv)</span>
              </button>
              <button type="button" className="btn-download-xlsx" onClick={handleDownloadXlsx}>
                <FileSpreadsheet size={16} />
                <span>Download Excel (.xlsx)</span>
              </button>
            </div>
          </div>
        )}

        {!isMaterial && toolResult && (
          <div className="download-ready-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#15803d', fontWeight: 800, fontSize: 14 }}>
              <CheckCircle2 size={18} />
              <span>
                Tool Report Ready ({toolResult.filters.start_date} to {toolResult.filters.end_date})
              </span>
            </div>

            <div className="download-summary-grid">
              <div className="download-summary-pill">
                <span className="download-summary-label">Journey Events</span>
                <span className="download-summary-val">{toolResult.summary.total_events}</span>
              </div>
              <div className="download-summary-pill">
                <span className="download-summary-label">Assignments</span>
                <span className="download-summary-val">{toolResult.summary.assignments_count}</span>
              </div>
              <div className="download-summary-pill">
                <span className="download-summary-label">Returns</span>
                <span className="download-summary-val">{toolResult.summary.returns_count}</span>
              </div>
              <div className="download-summary-pill">
                <span className="download-summary-label">Total Fleet</span>
                <span className="download-summary-val">{toolResult.summary.total_fleet_count}</span>
              </div>
            </div>

            <div className="download-actions-row">
              <button type="button" className="btn-download-csv" onClick={handleDownloadCsv}>
                <Download size={16} />
                <span>Download CSV (.csv)</span>
              </button>
              <button type="button" className="btn-download-xlsx" onClick={handleDownloadXlsx}>
                <FileSpreadsheet size={16} />
                <span>Download Excel (.xlsx)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DownloadReportPage;
