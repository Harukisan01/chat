import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cloud, Server, Database, Shield, Activity, Plus, FileCode2, Play, Search, Settings, ExternalLink, Clock, MessageSquare, Trash2 } from 'lucide-react';
import { listSessions } from '../../services/api';

/**
 * PROJECTS VIEW
 * This component handles the 'Projects' tab, showing both infrastructure
 * status (mocked) and real chat history (interactive).
 */
export function ProjectsView() {
  const [activeTab, setActiveTab] = useState<'history' | 'azure' | 'python'>('history');
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch real chat sessions from backend
  useEffect(() => {
    if (activeTab === 'history') {
      fetchSessions();
    }
  }, [activeTab]);

  const fetchSessions = async () => {
    setIsLoading(true);
    try {
      /**
       * BACKEND INTEGRATION:
       * Call to GET /api/history/sessions
       * Expected response format:
       * Array<{
       *   id: string,
       *   title: string,
       *   created_at: string (ISO),
       *   updated_at: string (ISO),
       *   message_count: number
       * }>
       */
      const data = await listSessions(20);
      setSessions(data);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#FAFAFA] overflow-hidden">
      <header className="h-16 flex items-center justify-between px-6 shrink-0 border-b border-gray-100 bg-white">
        <h2 className="text-lg font-semibold text-gray-800">Workspace Management</h2>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} label="History" />
          <TabButton active={activeTab === 'azure'} onClick={() => setActiveTab('azure')} label="Azure Hub" />
          <TabButton active={activeTab === 'python'} onClick={() => setActiveTab('python')} label="Python Scripts" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-6xl mx-auto"
        >
          <AnimatePresence mode="wait">
            {activeTab === 'history' && (
              <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <HistorySection sessions={sessions} isLoading={isLoading} onRefresh={fetchSessions} />
              </motion.div>
            )}
            {activeTab === 'azure' && (
              <motion.div key="azure" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <AzureDashboard />
              </motion.div>
            )}
            {activeTab === 'python' && (
              <motion.div key="python" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <PythonProjects />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}

function TabButton({ active, onClick, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${active ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
    >
      {label}
    </button>
  );
}

function HistorySection({ sessions, isLoading, onRefresh }: any) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Conversation History</h3>
          <p className="text-sm text-gray-500">Access your past AI interactions and knowledge deployments.</p>
        </div>
        <button
          onClick={onRefresh}
          className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition-all active:scale-95"
        >
          <Activity size={16} className={isLoading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
          ))
        ) : sessions.length > 0 ? (
          sessions.map((session: any) => (
            <SessionRow key={session.id} session={session} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <MessageSquare size={48} className="text-gray-300 mb-4" />
            <p className="text-gray-500 font-medium">No sessions found in this tenant.</p>
            <button className="mt-4 text-red-600 font-bold hover:underline">Start your first chat</button>
          </div>
        )}
      </div>
    </div>
  );
}

function SessionRow({ session }: any) {
  return (
    <div className="group bg-white p-4 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all flex items-center justify-between cursor-pointer">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-red-50 text-red-600 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-colors">
          <MessageSquare size={20} />
        </div>
        <div>
          <h4 className="font-bold text-gray-900">{session.title || 'Untitled Conversation'}</h4>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-gray-400 flex items-center gap-1 uppercase font-bold tracking-wider">
              <Clock size={12} /> {new Date(session.updated_at || Date.now()).toLocaleDateString()}
            </span>
            <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">
              {session.message_count || 0} MESSAGES
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
          <Trash2 size={18} />
        </button>
        <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
          <ExternalLink size={18} />
        </button>
      </div>
    </div>
  );
}

function AzureDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={Cloud} title="Total Resources" value="14" trend="+2 this week" color="blue" />
        <StatCard icon={Activity} title="Monthly Budget" value="€12.40 / €50.00" trend="On track" color="purple" />
        <StatCard icon={Shield} title="Security Score" value="98%" trend="Zero Trust Active" color="green" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-bold text-gray-800">Provisioned Stack</h3>
          <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 bg-green-100 text-green-700 rounded-full border border-green-200">Terraform Synced</span>
        </div>
        <div className="divide-y divide-gray-100">
          <ResourceRow icon={Server} name="Frontend Web App" type="App Service (B1)" location="West Europe" status="Running" />
          <ResourceRow icon={Server} name="Backend API (FastAPI)" type="App Service (B1)" location="West Europe" status="Running" />
          <ResourceRow icon={Database} name="Chat History DB" type="Cosmos DB" location="Sweden Central" status="Online" />
          <ResourceRow icon={Database} name="User Database" type="PostgreSQL" location="West Europe" status="Online" />
          <ResourceRow icon={Search} name="RAG Vector Store" type="AI Search" location="Sweden Central" status="Online" />
          <ResourceRow icon={Cloud} name="LLM Inference" type="Azure OpenAI" location="Sweden Central" status="Online" />
        </div>
      </div>
    </div>
  );
}

function PythonProjects() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Python Workspaces</h3>
          <p className="text-sm text-gray-500">Manage scripts and agent logic deployments.</p>
        </div>
        <button className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md active:scale-95">
          <Plus size={18} /> Create Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ProjectCard
          name="Data Scraper Agent"
          description="BeautifulSoup based web scraper for daily news aggregation."
          status="Running"
          runtime="Python 3.11"
          lastDeployed="2 hours ago"
        />
        <ProjectCard
          name="FastAPI Microservice"
          description="Custom API endpoints for PDF processing and text extraction."
          status="Stopped"
          runtime="Python 3.10"
          lastDeployed="3 days ago"
        />
        <ProjectCard
          name="LangChain Experiment"
          description="Testing new ReAct agent patterns with local tools."
          status="Development"
          runtime="Python 3.11"
          lastDeployed="Just now"
        />
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, title, value, trend, color }: any) {
  const colors: any = {
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    green: 'bg-green-50 text-green-600'
  };
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-start gap-4">
      <div className={`p-3 rounded-xl ${colors[color] || 'bg-gray-50 text-gray-600'}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{title}</p>
        <h4 className="text-xl font-bold text-gray-900">{value}</h4>
        <p className="text-[10px] text-gray-400 mt-1 font-bold">{trend}</p>
      </div>
    </div>
  );
}

function ResourceRow({ icon: Icon, name, type, location, status }: any) {
  return (
    <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group">
      <div className="flex items-center gap-4">
        <div className="p-2.5 bg-gray-100 text-gray-600 rounded-xl group-hover:bg-white border border-transparent group-hover:border-gray-200 transition-all">
          <Icon size={18} />
        </div>
        <div>
          <p className="font-bold text-gray-900 text-sm">{name}</p>
          <p className="text-[11px] text-gray-500 font-medium">{type} • {location}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${status === 'Running' || status === 'Online' || status === 'Secured'
            ? 'bg-green-50 text-green-700 border-green-100'
            : 'bg-gray-50 text-gray-400 border-gray-100'
          }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${status === 'Running' || status === 'Online' || status === 'Secured' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-gray-300'}`} />
          {status}
        </span>
        <button className="text-gray-300 hover:text-gray-500 transition-colors">
          <Settings size={18} />
        </button>
      </div>
    </div>
  );
}

function ProjectCard({ name, description, status, runtime, lastDeployed }: any) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 flex flex-col h-full hover:shadow-lg transition-all group cursor-pointer active:scale-[0.98]">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2.5 bg-red-50 text-red-600 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-colors">
          <FileCode2 size={24} />
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${status === 'Running' ? 'bg-green-50 text-green-700 border-green-100' :
            status === 'Development' ? 'bg-amber-50 text-amber-700 border-amber-100' :
              'bg-gray-50 text-gray-500 border-gray-100'
          }`}>
          {status}
        </span>
      </div>
      <h4 className="font-bold text-gray-900 mb-1 pointer-events-none">{name}</h4>
      <p className="text-sm text-gray-500 mb-6 flex-1 line-clamp-2 leading-relaxed">{description}</p>

      <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
        <div className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
          <p>{runtime}</p>
          <p className="text-gray-300">{lastDeployed}</p>
        </div>
        <div className="flex gap-2">
          <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
            <Play size={18} />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all">
            <ExternalLink size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
