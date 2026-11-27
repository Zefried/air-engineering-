import api from './axios';

export interface StockReportItem {
  id: number;
  product_id: number;
  product_name: string;
  brand: string;
  category_id: number | null;
  category_name: string;
  size_label: string;
  sku: string;
  stock: number;
  min_threshold: number;
  uom: string;
  unit_cost: number;
  valuation: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
  safety_ratio: number;
  reorder: {
    recommended_qty: number;
    estimated_cost: number;
  };
  impacted_projects: {
    id: number;
    name: string;
    client: string;
    project_code: string;
    site_location: string;
  }[];
}

export interface StockReportKPIs {
  total_items: number;
  total_stock_qty: number;
  total_valuation: number;
  in_stock_count: number;
  low_stock_count: number;
  out_of_stock_count: number;
  needs_attention_count: number;
  total_reorder_cost: number;
  impacted_projects_count: number;
}

export interface StockReportSummaryResponse {
  status: boolean;
  kpis: StockReportKPIs;
  categories: { id: number; name: string }[];
  items: StockReportItem[];
}

export const stockReportApi = {
  getSummary: async (params?: {
    category_id?: string | number;
    status?: 'all' | 'in_stock' | 'low_stock' | 'out_of_stock' | 'needs_attention';
    search?: string;
  }): Promise<StockReportSummaryResponse> => {
    const res = await api.get('/reports/stock-summary', { params });
    return res.data;
  },
};
