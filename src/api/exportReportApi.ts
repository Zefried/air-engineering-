import api from './axios';

export interface MaterialMovementRow {
  date: string;
  transaction_code: string;
  project_code: string;
  project_name: string;
  sku: string;
  product_name: string;
  size_label: string;
  category_name: string;
  type: string;
  quantity: number;
  damaged_quantity: number;
  uom: string;
  pre_stock: number;
  post_stock: number;
  worker_name: string;
  logged_by: string;
  is_reversed: boolean;
  notes: string;
}

export interface MaterialSnapshotRow {
  sku: string;
  product_name: string;
  brand: string;
  size_label: string;
  category_name: string;
  stock: number;
  min_threshold: number;
  uom: string;
  unit_cost: number;
  valuation: number;
  status: string;
}

export interface MaterialExportResponse {
  status: boolean;
  filters: { start_date: string; end_date: string };
  summary: {
    total_movements: number;
    total_issued: number;
    total_restocked: number;
    total_damaged: number;
    projects_count: number;
  };
  movements: MaterialMovementRow[];
  stock_snapshot: MaterialSnapshotRow[];
}

export interface ToolJourneyExportRow {
  date: string;
  tool_code: string;
  tool_name: string;
  category: string;
  event_type: string;
  title: string;
  worker_name: string;
  project_name: string;
  condition_before: string;
  condition_after: string;
  handled_by: string;
  notes: string;
}

export interface ToolFleetExportRow {
  tool_code: string;
  name: string;
  category: string;
  brand: string;
  status: string;
  current_condition: string;
  assigned_worker: string;
  assigned_project: string;
  expected_return_date: string;
  is_overdue: string;
  purchase_cost: number;
  storage_location: string;
}

export interface ToolExportResponse {
  status: boolean;
  filters: { start_date: string; end_date: string };
  summary: {
    total_events: number;
    assignments_count: number;
    returns_count: number;
    total_fleet_count: number;
    in_field_count: number;
  };
  journeys: ToolJourneyExportRow[];
  fleet_snapshot: ToolFleetExportRow[];
}

export const exportReportApi = {
  getMaterialReport: async (params: {
    start_date: string;
    end_date: string;
    project_id?: string | number;
  }): Promise<MaterialExportResponse> => {
    const res = await api.get('/reports/export/materials', { params });
    return res.data;
  },

  getToolReport: async (params: {
    start_date: string;
    end_date: string;
  }): Promise<ToolExportResponse> => {
    const res = await api.get('/reports/export/tools', { params });
    return res.data;
  },
};
