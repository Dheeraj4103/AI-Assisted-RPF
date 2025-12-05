import React, { useState, useEffect, createContext, useContext } from 'react';
import { Settings, Plus, FileText, Users, BarChart2, Mail, CheckCircle, XCircle, BrainCircuit, TrendingUp } from 'lucide-react';
import { RFP, RFPStatus, Vendor, Proposal, EvaluationWeights, DEFAULT_WEIGHTS } from './types';
import { CreateRFPModal } from './components/CreateRFPModal';
import { RFPDetail } from './components/RFPDetail';
import { VendorList } from './components/VendorList';
import { AISettings } from './components/AISettings';
import { QuotationManager } from './components/QuotationManager';
import { EvaluationDashboard } from './components/EvaluationDashboard';
import { FeedbackForm } from './components/FeedbackForm';
import { TuningHistoryViewer } from './components/TuningHistoryViewer';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import * as api from './services/api';

// --- Context & State ---
interface AppContextType {
  rfps: RFP[];
  addRFP: (rfp: RFP) => void;
  updateRFPStatus: (id: string, status: RFPStatus) => void;
  vendors: Vendor[];
  addVendor: (vendor: Vendor) => void;
  proposals: Proposal[];
  addProposal: (p: Proposal) => void;
  evaluationWeights: EvaluationWeights;
  updateWeights: (w: EvaluationWeights) => void;
  apiKey: string;
  setApiKey: (key: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};

// --- Mock Data ---
const MOCK_VENDORS: Vendor[] = [
  { id: 'v1', name: 'TechSolutions Inc', email: 'sales@techsolutions.com', rating: 4.8, tags: ['Hardware', 'IT'] },
  { id: 'v2', name: 'BudgetBytes', email: 'quotes@budgetbytes.io', rating: 3.5, tags: ['Hardware', 'Discount'] },
  { id: 'v3', name: 'Enterprise Gear', email: 'contact@e-gear.com', rating: 4.5, tags: ['Enterprise', 'Support'] },
];

const MOCK_RFP: RFP = {
  id: 'rfp-001',
  title: 'Office Laptop Upgrade Q3',
  description: 'Need 50 high-performance laptops for engineering team.',
  budget: 75000,
  status: RFPStatus.OPEN,
  createdAt: new Date().toISOString(),
  deadline: '2023-12-01',
  items: [{ description: 'MacBook Pro M3', quantity: 50, specification: '16GB RAM, 512GB SSD' }],
  requirements: ['Net 30 Payment', '3 Year AppleCare']
};

export default function App() {
  const [rfps, setRfps] = useState<RFP[]>([MOCK_RFP]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [evaluationWeights, setEvaluationWeights] = useState<EvaluationWeights>(DEFAULT_WEIGHTS);
  const [apiKey, setApiKey] = useState<string>('');
  const [results, setResults] = useState<any[]>([]);
  const [evalLoading, setEvalLoading] = useState(false);
  const [proposalsLoading, setProposalsLoading] = useState(false);
  const [tuningHistory, setTuningHistory] = useState<any[]>([]);
  const [tuningLoading, setTuningLoading] = useState(false);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'vendors' | 'settings' | 'evaluation' | 'analytics'>('dashboard');
  const [selectedRFPId, setSelectedRFPId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Load API Key from local storage on mount
  useEffect(() => {
    const key = localStorage.getItem('gemini_api_key');
    if (key) setApiKey(key);
  }, []);

  // Load RFPs from database on mount
  useEffect(() => {
    (async () => {
      try {
        const response = await api.getRFPs();
        const rfpData = response?.data || [];
        if (Array.isArray(rfpData) && rfpData.length > 0) {
          // Convert DB RFPs to frontend format
          const convertedRFPs = rfpData.map((dbRfp: any) => ({
            id: dbRfp._id || dbRfp.id,
            title: dbRfp.title,
            description: dbRfp.description,
            budget: dbRfp.budget,
            status: dbRfp.status,
            createdAt: dbRfp.createdAt,
            deadline: dbRfp.deadline,
            items: dbRfp.items || [],
            requirements: dbRfp.mandatoryRequirements || []
          }));
          setRfps(convertedRFPs);
          // Set first RFP as selected
          if (convertedRFPs.length > 0) {
            setSelectedRFPId(convertedRFPs[0].id);
          }
        }
      } catch (e) {
        console.error("Failed to load RFPs", e);
        // Fall back to mock data if API fails
        setRfps([{
          id: 'rfp-001',
          title: 'Office Laptop Upgrade Q3',
          description: 'Need 50 high-performance laptops for engineering team.',
          budget: 75000,
          status: RFPStatus.OPEN,
          createdAt: new Date().toISOString(),
          deadline: '2023-12-01',
          items: [{ description: 'MacBook Pro M3', quantity: 50, specification: '16GB RAM, 512GB SSD' }],
          requirements: ['Net 30 Payment', '3 Year AppleCare']
        }]);
        setSelectedRFPId('rfp-001');
      }
    })();
  }, []);

  // Load Vendors from database on mount
  useEffect(() => {
    (async () => {
      try {
        const response = await api.getVendors();
        const vendorData = response?.data || [];
        if (Array.isArray(vendorData) && vendorData.length > 0) {
          const convertedVendors = vendorData.map((v: any) => ({
            id: v._id || v.id,
            name: v.name,
            email: v.email,
            rating: v.historicalRating || 0,
            tags: v.certifications || []
          }));
          setVendors(convertedVendors);
        }
      } catch (e) {
        console.error("Failed to load Vendors", e);
      }
    })();
  }, []);

  const handleSetApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
  };

  // Load data when switching tabs
  useEffect(() => {
    const rfpId = selectedRFPId || rfps[0]?.id;
    if (!rfpId) return;

    if (activeTab === 'evaluation') {
      (async () => {
        await fetchQuotations(rfpId);
        // also load latest evaluation results if any
        try {
          const res = await api.getEvaluationResults(rfpId).catch(() => null);
          const data = res?.data || [];
          if (Array.isArray(data)) {
            setResults(data as any[]);
            // update weights from first result if available
            if (data.length > 0 && data[0].weights) {
              const w = data[0].weights;
              setEvaluationWeights({
                technicalCompliance: w.technical ?? w.technicalCompliance ?? 0,
                price: w.price ?? w.price ?? 0,
                deliverySupport: w.delivery ?? w.deliverySupport ?? 0,
                vendorExperience: w.vendor ?? w.vendorExperience ?? 0
              });
            }
          }
        } catch (err) {
          console.error('Failed to load evaluation results', err);
        }
      })();
    }

    if (activeTab === 'analytics') {
      (async () => {
        await fetchTuningHistory(rfpId);
        await fetchAnalytics(rfpId);
      })();
    }
  }, [activeTab, selectedRFPId, rfps]);

  const addRFP = async (rfp: RFP) => {
    try {
      // Prepare payload for backend
      const payload = {
        title: rfp.title,
        description: rfp.description,
        budget: rfp.budget,
        deadline: rfp.deadline,
        items: rfp.items,
        requirements: rfp.requirements,
        organizationId: rfp.organizationId
      };

      // Call backend to create RFP
      const res = await api.createRFP(payload);
      if (res.success) {
        // Add the returned RFP (with _id) to state
        const createdRFP: RFP = {
          id: res.data._id,
          title: res.data.title,
          description: res.data.description,
          budget: res.data.budget,
          status: res.data.status,
          createdAt: res.data.createdAt,
          deadline: res.data.deadline,
          items: res.data.items,
          requirements: res.data.requirements
        };
        setRfps([createdRFP, ...rfps]);
        // Auto-select the newly created RFP
        setSelectedRFPId(createdRFP.id);
      }
    } catch (err) {
      console.error('Error creating RFP:', err);
      alert('Failed to create RFP');
    }
  };

  const updateRFPStatus = (id: string, status: RFPStatus) => {
    setRfps(rfps.map(r => r.id === id ? { ...r, status } : r));
  };
  const addProposal = (p: Proposal) => setProposals([...proposals, p]);
  const addVendor = (vendor: Vendor) => setVendors([...vendors, vendor]);

  // API-backed actions
  const handleAddQuotation = async (q: any) => {
    const rfpId = selectedRFPId || rfps[0]?.id;
    if (!rfpId) {
      console.error('No RFP selected');
      return;
    }
    try {
      const created = await api.addQuotation(rfpId, q).catch(() => null);
      if (created && created.id) {
        setProposals((prev) => [...prev, created]);
      } else {
        addProposal({ ...q, id: `local-${Date.now()}`, status: 'Submitted' } as any);
      }
    } catch (err) {
      console.error('Failed to add quotation', err);
      addProposal({ ...q, id: `local-${Date.now()}`, status: 'Submitted' } as any);
    }
  };

  const runEvaluation = async () => {
    const rfpId = selectedRFPId || rfps[0]?.id;
    if (!rfpId) {
      console.error('No RFP selected');
      return;
    }
    setEvalLoading(true);
    try {
      await api.evaluateRFP(rfpId).catch(() => null);
      const res = await api.getEvaluationResults(rfpId).catch(() => null);
      const data = res?.data || [];
      if (Array.isArray(data)) {
        setResults(data as any[]);
        if (data.length > 0 && data[0].weights) {
          const w = data[0].weights;
          setEvaluationWeights({
            technicalCompliance: w.technical ?? w.technicalCompliance ?? 0,
            price: w.price ?? w.price ?? 0,
            deliverySupport: w.delivery ?? w.deliverySupport ?? 0,
            vendorExperience: w.vendor ?? w.vendorExperience ?? 0
          });
        }
      }
    } catch (err) {
      console.error('Evaluation failed', err);
    } finally {
      setEvalLoading(false);
    }
  };

  const handleSubmitFeedback = async (payload: any) => {
    const rfpId = payload.rfpId || selectedRFPId || rfps[0]?.id;
    if (!rfpId) {
      console.error('No RFP selected');
      return;
    }
    try {
      await api.submitFeedback(rfpId, payload);
    } catch (err) {
      console.error('Feedback submit failed', err);
      throw err;
    }
  };

  // Fetch quotations when opening evaluation tab
  const fetchQuotations = async (rfpId?: string) => {
    const id = rfpId || selectedRFPId || rfps[0]?.id;
    if (!id) return;
    setProposalsLoading(true);
    try {
      const res = await api.getQuotations(id).catch(() => null);
      if (res?.data) {
        // map to Proposal type if necessary
        setProposals(res.data as any[]);
      } else if (Array.isArray(res)) {
        setProposals(res as any[]);
      }
    } catch (err) {
      console.error('Failed to fetch quotations', err);
    } finally {
      setProposalsLoading(false);
    }
  };

  const fetchTuningHistory = async (rfpId?: string) => {
    const id = rfpId || selectedRFPId || rfps[0]?.id;
    if (!id) return;
    setTuningLoading(true);
    try {
      const res = await api.getTuningHistory(id).catch(() => null);
      const logs = res?.data || [];
      // Map backend tuning log shape to frontend TuningHistoryViewer shape
      const mapped = (logs || []).map((log: any) => ({
        _id: log._id,
        rfpId: log.rfpId,
        timestamp: log.adjustedAt || log.createdAt || log.updatedAt || new Date().toISOString(),
        previousWeights: {
          technical: log.previousWeightsId?.technicalCompliance ?? log.previousWeights?.technical ?? 0,
          price: log.previousWeightsId?.price ?? log.previousWeights?.price ?? 0,
          delivery: log.previousWeightsId?.deliverySupport ?? log.previousWeights?.delivery ?? 0,
          vendor: log.previousWeightsId?.vendorExperience ?? log.previousWeights?.vendor ?? 0
        },
        newWeights: {
          technical: log.newWeightsId?.technicalCompliance ?? log.newWeights?.technical ?? 0,
          price: log.newWeightsId?.price ?? log.newWeights?.price ?? 0,
          delivery: log.newWeightsId?.deliverySupport ?? log.newWeights?.delivery ?? 0,
          vendor: log.newWeightsId?.vendorExperience ?? log.newWeights?.vendor ?? 0
        },
        patterns: (log.patterns || []).map((p: any) => ({ type: p.description || 'pattern', confidence: p.confidence ?? p.confidence ?? 0, description: p.description || p.type || '' })),
        overallConfidence: log.confidenceScore ?? log.overallConfidence ?? 0,
        divergencesAnalyzed: log.feedbackCount ?? log.evidenceCount ?? 0,
        reasoning: log.reasoning || ''
      }));

      setTuningHistory(mapped as any[]);
    } catch (err) {
      console.error('Failed to fetch tuning history', err);
    } finally {
      setTuningLoading(false);
    }
  };

  const fetchAnalytics = async (rfpId?: string) => {
    const id = rfpId || selectedRFPId || rfps[0]?.id;
    if (!id) return;
    setAnalyticsLoading(true);
    try {
      const res = await api.getAnalytics(id).catch(() => null);
      const d = res?.data || {};

      // Transform backend analytics into the shape expected by AnalyticsDashboard
      const analyticsData = {
        totalEvaluations: d.quotationCount ?? 0,
        totalDivergences: d.summary?.totalFeedback ?? d.feedbackCount ?? 0,
        averageDivergence: 0,
        tuningsApplied: d.tuningLogsCount ?? 0,
        averageConfidence: d.summary?.averageConfidence ?? 0,
        accuracyImprovement: d.latestTuningLog?.performanceImprovement ?? 0,
        estimatedCostSavings: Math.round((d.latestTuningLog?.performanceImprovement ?? 0) / 2),
        decisionSpeedImprovement: 5,
        evaluationAccuracy: (d.latestTuningLog ? [
          { week: 'Before', beforeTuning: 60, afterTuning: d.latestTuningLog?.performanceImprovement ?? 70 }
        ] : []),
        costTrend: [],
        divergenceReasons: []
      };

      setAnalytics(analyticsData as any);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const renderContent = () => {
    if (activeTab === 'settings') return <AISettings />;
    if (activeTab === 'vendors') return <VendorList />;

    if (activeTab === 'evaluation') {
      return (
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Evaluation Workflow</h2>
            <p className="text-slate-500">Add quotations, run evaluation, provide feedback to train AI</p>
          </div>

          {/* Tab Navigation */}
          <div className="bg-white rounded-lg shadow p-4 border-b border-slate-200">
            <div className="flex gap-4">
              {['quotations', 'results', 'feedback'].map((tab) => (
                <button
                  key={tab}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === tab
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  {tab === 'quotations' ? '📄 Add Quotations' : tab === 'results' ? '📊 View Results' : '💬 Feedback'}
                </button>
              ))}
            </div>
          </div>

          {/* Quotation Manager */}
          <QuotationManager
            rfpId={selectedRFPId || 'rfp-001'}
            quotations={proposals}
            onAdd={handleAddQuotation}
            isLoading={proposalsLoading}
          />

          {/* Evaluation Results */}
          <div className="flex gap-3 mb-4">
            <button onClick={runEvaluation} className="px-4 py-2 bg-indigo-600 text-white rounded">Run Evaluation</button>
            <div className="text-sm text-slate-600 self-center">{evalLoading ? 'Running...' : 'Ready'}</div>
          </div>

          <EvaluationDashboard
            results={results.length > 0 ? results : []}
            weights={{
              technical: evaluationWeights.technicalCompliance,
              price: evaluationWeights.price,
              delivery: evaluationWeights.deliverySupport,
              vendor: evaluationWeights.vendorExperience
            }}
            isLoading={evalLoading}
          />

          {/* Feedback Form */}
          <FeedbackForm
            rfpId={selectedRFPId || 'rfp-001'}
            aiRecommendedQuotation={{
              quotationId: results?.[0]?.quotationId || 'q1',
              vendorName: results?.[0]?.vendorName || 'TechSolutions Inc',
              finalScore: results?.[0]?.finalScore || 0
            }}
            userSelectedQuotation={undefined}
            onSubmit={handleSubmitFeedback}
            isLoading={false}
          />
        </div>
      );
    }

    if (activeTab === 'analytics') {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Analytics & Insights</h2>
            <p className="text-slate-500">Track AI accuracy, cost savings, and system learning progress</p>
          </div>

          <AnalyticsDashboard
            data={analytics || undefined}
            isLoading={analyticsLoading}
          />

          <TuningHistoryViewer
            tuningHistory={tuningHistory}
            isLoading={tuningLoading}
          />
        </div>
      );
    }

    if (selectedRFPId) {
      const rfp = rfps.find(r => r.id === selectedRFPId);
      return rfp ? <RFPDetail rfp={rfp} onBack={() => setSelectedRFPId(null)} /> : <div>RFP Not Found</div>;
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Procurement Dashboard</h2>
            <p className="text-slate-500">Manage your active requests and evaluations.</p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus size={20} /> New RFP
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Active RFPs" value={rfps.filter(r => r.status === RFPStatus.OPEN).length} icon={<FileText className="text-blue-500" />} />
          <StatCard title="Pending Proposals" value={proposals.length} icon={<Mail className="text-orange-500" />} />
          <StatCard title="Avg. Savings (AI)" value="12%" icon={<BrainCircuit className="text-purple-500" />} />
        </div>

        {/* RFP List */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-semibold text-slate-800">Recent Requests</h3>
          </div>
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-medium">
              <tr>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Budget</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Deadline</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rfps.map(rfp => (
                <tr key={rfp.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{rfp.title}</td>
                  <td className="px-6 py-4">${rfp.budget.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={rfp.status} />
                  </td>
                  <td className="px-6 py-4">{new Date(rfp.deadline).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedRFPId(rfp.id)}
                      className="text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rfps.length === 0 && (
            <div className="p-8 text-center text-slate-400">No RFPs found. Create one to get started.</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <AppContext.Provider value={{
      rfps, addRFP, updateRFPStatus,
      vendors, addVendor, proposals, addProposal,
      evaluationWeights, updateWeights: setEvaluationWeights,
      apiKey, setApiKey: handleSetApiKey
    }}>
      <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-900 text-slate-300 flex-shrink-0 flex flex-col">
          <div className="p-6">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <BrainCircuit className="text-indigo-400" />
              ProcureAI
            </h1>
          </div>
          <nav className="flex-1 px-4 space-y-2">
            <NavItem
              active={activeTab === 'dashboard' && !selectedRFPId}
              onClick={() => { setActiveTab('dashboard'); setSelectedRFPId(null); }}
              icon={<BarChart2 size={20} />}
              label="Dashboard"
            />
            <NavItem
              active={activeTab === 'evaluation'}
              onClick={() => { setActiveTab('evaluation'); setSelectedRFPId(null); }}
              icon={<FileText size={20} />}
              label="Evaluation"
            />
            <NavItem
              active={activeTab === 'analytics'}
              onClick={() => { setActiveTab('analytics'); setSelectedRFPId(null); }}
              icon={<TrendingUp size={20} />}
              label="Analytics"
            />
            <NavItem
              active={activeTab === 'vendors'}
              onClick={() => { setActiveTab('vendors'); setSelectedRFPId(null); }}
              icon={<Users size={20} />}
              label="Vendors"
            />
            <NavItem
              active={activeTab === 'settings'}
              onClick={() => { setActiveTab('settings'); setSelectedRFPId(null); }}
              icon={<Settings size={20} />}
              label="AI Configuration"
            />
          </nav>
          <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
            v1.0.0 • React + Gemini
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          {/* Header */}
          <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-8 py-4 flex justify-between items-center">
            <div className="text-sm breadcrumbs text-slate-500">
              {activeTab === 'evaluation' ? 'Evaluation Workflow' : activeTab === 'analytics' ? 'Analytics & Insights' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} {selectedRFPId && ' / RFP Details'}
            </div>
            <div className="flex items-center gap-4">
              {!apiKey && (
                <span className="text-red-500 text-xs font-bold bg-red-50 px-2 py-1 rounded">API Key Missing</span>
              )}
              <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
                JD
              </div>
            </div>
          </header>

          <div className="p-8 max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>

        {isCreateModalOpen && <CreateRFPModal onClose={() => setIsCreateModalOpen(false)} />}
      </div>
    </AppContext.Provider>
  );
}

// Sub-components used only in layout
const NavItem = ({ active, onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${active ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-800'
      }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ title, value, icon }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
    <div className="p-3 bg-slate-50 rounded-lg">{icon}</div>
    <div>
      <div className="text-sm text-slate-500 font-medium">{title}</div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
    </div>
  </div>
);

const StatusBadge = ({ status }: { status: RFPStatus }) => {
  const colors = {
    [RFPStatus.DRAFT]: 'bg-slate-100 text-slate-600',
    [RFPStatus.OPEN]: 'bg-green-100 text-green-700',
    [RFPStatus.EVALUATING]: 'bg-indigo-100 text-indigo-700',
    [RFPStatus.CLOSED]: 'bg-gray-100 text-gray-400',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status]}`}>
      {status}
    </span>
  );
};
