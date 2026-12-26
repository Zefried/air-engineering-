import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Building2,
  MapPin,
  User,
  HardHat,
  Plus,
  Check,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import './Styles/AddProject.css';
import type { ProjectWorker, ProjectStatus } from './projectTypes';
import { usersApi } from '../../api/usersApi';
import { projectsApi } from '../../api/projectsApi';

export const AddProject: React.FC = () => {
  const navigate = useNavigate();

  // Form Fields
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [siteLocation, setSiteLocation] = useState('');
  const [managerId, setManagerId] = useState<string>('');
  const [status, setStatus] = useState<ProjectStatus>('In Progress');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');

  // Real DB Workers & Managers
  const [availableWorkers, setAvailableWorkers] = useState<ProjectWorker[]>([]);
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<Set<number>>(new Set());
  const [availableManagers, setAvailableManagers] = useState<{ id: number; name: string; email: string }[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(true);

  // Quick Add Worker inline (persists to DB via usersApi)
  const [showQuickAddWorker, setShowQuickAddWorker] = useState(false);
  const [quickWorkerName, setQuickWorkerName] = useState('');
  const [quickWorkerLogin, setQuickWorkerLogin] = useState('');
  const [quickWorkerPhone, setQuickWorkerPhone] = useState('');
  const [isAddingWorker, setIsAddingWorker] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Load team users strictly from backend API
  useEffect(() => {
    const loadTeam = async () => {
      try {
        setLoadingTeam(true);
        const res = await usersApi.getAll({ per_page: 100 });
        if (res && res.data && res.data.data) {
          const apiWorkers = res.data.data
            .filter((u) => u.role === 'worker' || u.role === 'technician')
            .map((u) => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              phone: u.phone || undefined,
            }));
          setAvailableWorkers(apiWorkers);

          const apiManagers = res.data.data
            .filter((u) => u.role === 'manager' || u.role === 'admin' || u.role === 'subadmin')
            .map((u) => ({
              id: u.id,
              name: u.name,
              email: u.email,
            }));
          setAvailableManagers(apiManagers);
          if (apiManagers.length > 0) {
            setManagerId(String(apiManagers[0].id));
          }
        }
      } catch (err) {
        console.error('Failed to load team from backend:', err);
        setErrorNotice('Could not load managers & workers from server. Please refresh.');
      } finally {
        setLoadingTeam(false);
      }
    };
    loadTeam();
  }, []);

  const toggleWorker = (id: number) => {
    setSelectedWorkerIds((prev) => {
      const updated = new Set(prev);
      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }
      return updated;
    });
  };

  const handleQuickAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickWorkerName.trim()) return;
    setErrorNotice(null);

    try {
      setIsAddingWorker(true);
      const email = quickWorkerLogin.trim() || `worker.${Date.now().toString().slice(-5)}@babaair.in`;
      const res = await usersApi.create({
        name: quickWorkerName.trim(),
        email,
        role: 'worker',
        phone: quickWorkerPhone.trim() || undefined,
        password: 'password',
      });

      if (res.status && res.data) {
        const created: ProjectWorker = {
          id: res.data.id,
          name: res.data.name,
          email: res.data.email,
          role: res.data.role,
          phone: res.data.phone || undefined,
        };
        setAvailableWorkers((prev) => [...prev, created]);
        setSelectedWorkerIds((prev) => new Set(prev).add(Number(created.id)));
        setQuickWorkerName('');
        setQuickWorkerLogin('');
        setQuickWorkerPhone('');
        setShowQuickAddWorker(false);
      }
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      setErrorNotice(apiErr?.response?.data?.message || 'Failed to register worker in database.');
    } finally {
      setIsAddingWorker(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    setErrorNotice(null);

    try {
      await projectsApi.createProject({
        name: name.trim(),
        client: client.trim() || 'Direct Client',
        site_location: siteLocation.trim() || 'Main Site Facility',
        manager_id: managerId ? Number(managerId) : null,
        status:
          status === 'In Progress'
            ? 'in_progress'
            : status === 'Planning'
            ? 'planning'
            : status === 'Completed'
            ? 'completed'
            : 'on_hold',
        start_date: startDate || null,
        due_date: dueDate || null,
        description: description.trim() || null,
        worker_ids: Array.from(selectedWorkerIds),
      });

      setSuccessNotice(`Project "${name}" and Site "${siteLocation || name}" created successfully!`);
      setTimeout(() => {
        navigate('/dashboard/projects');
      }, 650);
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const firstFieldErr = apiErr?.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : null;
      setErrorNotice(firstFieldErr || apiErr?.response?.data?.message || 'Failed to create project. Please check your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-project-container">
      <Link to="/dashboard/projects" className="add-project-back-btn">
        <ArrowLeft size={16} /> Back to Projects & Sites
      </Link>

      <div className="add-project-header">
        <div className="header-icon-box">
          <Building2 size={24} />
        </div>
        <div>
          <h1>Create Project & Job Site</h1>
          <p>Register an HVAC project contract, site physical location, manager, and deployed technicians.</p>
        </div>
      </div>

      {successNotice && (
        <div className="p-3 mb-6 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-sm font-medium flex items-center gap-2">
          <CheckCircle2 size={18} className="text-emerald-600" />
          <span>{successNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="p-3 mb-6 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-sm font-medium flex items-center gap-2">
          <AlertCircle size={18} className="text-rose-600 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      <div className="add-project-card">
        <form onSubmit={handleSubmit}>
          <h3 className="project-section-title">
            <Building2 size={15} /> 1. Project & Site Location
          </h3>

          <div className="form-grid-2col">
            <div className="form-group-block">
              <label>
                Project Name <span className="req">*</span>
              </label>
              <div className="form-input-box">
                <Building2 size={16} />
                <input
                  type="text"
                  placeholder="e.g. Central Mall VRF HVAC Installation"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group-block">
              <label>Client / Contract Owner</label>
              <div className="form-input-box">
                <User size={16} />
                <input
                  type="text"
                  placeholder="e.g. DLF Retail Corp / Apollo Hospitals"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-group-block">
            <label>
              Physical Site Location & Plant Room <span className="req">*</span>
            </label>
            <div className="form-input-box">
              <MapPin size={16} />
              <input
                type="text"
                placeholder="e.g. Sector 18, Level 3 Plant Room, MG Road (Exact location where workers work)"
                value={siteLocation}
                onChange={(e) => setSiteLocation(e.target.value)}
                required
              />
            </div>
          </div>

          <h3 className="project-section-title mt-6">
            <HardHat size={15} /> 2. Site Incharge & Deployed Field Technicians
          </h3>

          <div className="form-grid-2col">
            <div className="form-group-block">
              <label>
                Site Incharge (Project Manager)
              </label>
              <div className="form-input-box">
                <User size={16} />
                <select
                  value={managerId}
                  onChange={(e) => setManagerId(e.target.value)}
                  disabled={loadingTeam}
                >
                  {availableManagers.length === 0 ? (
                    <option value="">No managers registered yet</option>
                  ) : (
                    availableManagers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.email})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="form-group-block">
              <label>Project Status</label>
              <div className="form-input-box">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                >
                  <option value="In Progress">In Progress (Active Site)</option>
                  <option value="Planning">Planning / Setup</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-group-block">
            <label>
              Deploy Field Workers (Technicians) to this Site
            </label>
            <p className="text-xs text-slate-500 mb-2">
              Select technicians who are assigned to work at this physical site. Tools and materials can be checked out directly to these technicians.
            </p>

            {loadingTeam ? (
              <div className="text-xs text-slate-500 py-3">Loading registered technicians...</div>
            ) : availableWorkers.length === 0 ? (
              <div className="p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-600 mb-2">
                No field workers/technicians found in database yet. Use &ldquo;+ Add New Worker&rdquo; below or add them in Team Management.
              </div>
            ) : (
              <div className="workers-selection-grid">
                {availableWorkers.map((worker) => {
                  const isSelected = selectedWorkerIds.has(Number(worker.id));
                  return (
                    <div
                      key={worker.id}
                      className={`worker-select-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleWorker(Number(worker.id))}
                    >
                      <div className="worker-card-left">
                        <div className="worker-card-avatar">
                          <HardHat size={15} />
                        </div>
                        <div className="worker-card-info">
                          <h4>{worker.name}</h4>
                          <p>{worker.email}</p>
                        </div>
                      </div>
                      <div className="worker-checkbox-box">
                        {isSelected && <Check size={12} strokeWidth={3} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="worker-selection-summary">
              <span>
                <strong>{selectedWorkerIds.size}</strong> field technicians currently selected for this job site.
              </span>
              <button
                type="button"
                className="quick-add-worker-toggle"
                onClick={() => setShowQuickAddWorker((prev) => !prev)}
              >
                <Plus size={14} /> {showQuickAddWorker ? 'Cancel New Worker' : '+ Add New Worker'}
              </button>
            </div>

            {showQuickAddWorker && (
              <div className="quick-add-worker-box">
                <p className="text-xs font-semibold text-slate-700 m-0">
                  Quick Register & Assign Worker to Site Roster:
                </p>
                <div className="quick-add-grid">
                  <input
                    type="text"
                    placeholder="Worker Full Name"
                    className="quick-add-input"
                    value={quickWorkerName}
                    onChange={(e) => setQuickWorkerName(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Login Email / ID (e.g. rahul@babaair.in)"
                    className="quick-add-input"
                    value={quickWorkerLogin}
                    onChange={(e) => setQuickWorkerLogin(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Phone Number (optional)"
                    className="quick-add-input"
                    value={quickWorkerPhone}
                    onChange={(e) => setQuickWorkerPhone(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={handleQuickAddWorker}
                    disabled={isAddingWorker}
                    className="btn-quick-add"
                  >
                    {isAddingWorker ? 'Saving...' : 'Add'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <h3 className="project-section-title mt-6">
            <Calendar size={15} /> 3. Timeline & Work Scope
          </h3>

          <div className="form-grid-2col">
            <div className="form-group-block">
              <label>Start Date</label>
              <div className="form-input-box">
                <Calendar size={16} />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group-block">
              <label>Target Completion Date</label>
              <div className="form-input-box">
                <Calendar size={16} />
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-group-block">
            <label>Project Scope / Description</label>
            <textarea
              rows={3}
              placeholder="e.g. Full mechanical piping, refrigerant pressure testing, ducting and VRF unit commissioning."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-action-buttons">
            <button
              type="button"
              className="btn-form-cancel"
              onClick={() => navigate('/dashboard/projects')}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-form-submit"
            >
              <Check size={16} /> {isSubmitting ? 'Creating Project...' : 'Create Project & Job Site'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProject;
