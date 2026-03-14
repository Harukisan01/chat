import React, { useState, useEffect } from 'react';
import { Shield, Activity, Database, Settings, Power, Users, Trash2, RefreshCw, Lock, UserPlus, CheckCircle2, XCircle, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getUsageStats, getLogs, getUsers, toggleUserWhitelist } from '../../services/api';

export function AdminView({ theme, user }: { theme: 'light' | 'dark', user: any }) {
  const isDark = theme === 'dark';
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [stats, setStats] = useState<any>({
    usage: { totalCalls: 0, totalTokens: 0 },
    activeConnections: 0,
    memory: { totalMemories: 0 },
    features: {
      webSearch: true,
      imageGeneration: false,
      voiceMode: true,
      multiModal: true
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [logLimit, setLogLimit] = useState(50);
  const [activeTab, setActiveTab] = useState<'general' | 'users'>('general');
  const [users, setUsers] = useState<any[]>([]);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [isAddingUser, setIsAddingUser] = useState(false);

  // Auto-authenticate if user has admin role
  useEffect(() => {
    if (user?.role === 'admin') {
      setIsAuthenticated(true);
      loadRealStats();
      loadLogs();
      loadUsers();

      // Auto-refresh every 30s
      const timer = setInterval(() => {
        loadRealStats();
        loadLogs();
        if (activeTab === 'users') loadUsers();
      }, 30000);
      return () => clearInterval(timer);
    }
  }, [user, activeTab]);

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data.users || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const handleToggleWhitelist = async (email: string, currentStatus: boolean) => {
    try {
      await toggleUserWhitelist(email, !currentStatus);
      loadUsers();
    } catch (err) {
      console.error('Failed to toggle whitelist:', err);
    }
  };

  const handleAddUser = async () => {
    if (!newUserEmail || !newUserEmail.includes('@')) return;
    setIsAddingUser(true);
    try {
      await toggleUserWhitelist(newUserEmail, true);
      setNewUserEmail('');
      loadUsers();
    } catch (err) {
      console.error('Failed to add user:', err);
    } finally {
      setIsAddingUser(false);
    }
  };

  const loadLogs = async () => {
    try {
      const data = await getLogs(logLimit);
      setLogs(data.logs || []);
    } catch (err) {
      console.error('Failed to load logs:', err);
    }
  };

  const loadRealStats = async () => {
    setIsLoading(true);
    try {
      const data = await getUsageStats();
      setStats((prev: any) => ({
        ...prev,
        usage: { totalCalls: data.totalCalls || 0, totalTokens: data.totalTokens || 0 },
      }));
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshStats = () => {
    loadRealStats();
    loadLogs();
  };

  const handleClearMemory = () => {
    if (!confirm('Are you sure you want to delete ALL user memories? This cannot be undone.')) return;
    setIsLoading(true);
    setTimeout(() => {
      setStats((prev: any) => ({
        ...prev,
        memory: { totalMemories: 0 }
      }));
      setIsLoading(false);
      alert('Tutti i dati sono stati rimossi (Simulazione Frontend).');
    }, 1000);
  };

  const handleToggleFeature = (feature: string) => {
    setStats((prev: any) => ({
      ...prev,
      features: {
        ...prev.features,
        [feature]: !prev.features[feature]
      }
    }));
  };

  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-transparent">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 dark:bg-[#2a2d32]/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20 dark:border-white/5 max-w-sm w-full"
        >
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-red-600/10 rounded-2xl flex items-center justify-center">
              <Shield className="w-8 h-8 text-red-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center mb-2 tracking-tight">Admin Console</h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-8 text-sm">
            Accesso limitato agli amministratori.
          </p>
          <div className="text-center">
            <Lock className="inline-block text-gray-300 dark:text-gray-600 mb-2" size={24} />
            <p className="text-sm text-gray-400">Non hai i permessi necessari.</p>
          </div>
        </motion.div>
      </div >
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden">
      <motion.header
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-16 flex items-center justify-between px-8 shrink-0 border-b border-gray-100/50 dark:border-white/5"
      >
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1 bg-red-600/10 rounded-full border border-red-600/20">
            <Shield size={14} className="text-red-600" />
            <span className="text-[11px] font-bold text-red-600 uppercase tracking-widest">Admin Console</span>
          </div>

          <nav className="flex items-center gap-1 bg-gray-100/50 dark:bg-white/5 p-1 rounded-xl">
            {[
              { id: 'general', label: 'Dashboard', icon: <Activity size={14} /> },
              { id: 'users', label: 'Gestione Utenti', icon: <Users size={14} /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[13px] font-medium transition-all ${activeTab === tab.id
                  ? (isDark ? 'bg-white/10 text-white' : 'bg-white shadow-sm text-gray-900')
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={refreshStats}
            disabled={isLoading}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[13px] font-medium transition-all active:scale-95 disabled:opacity-50 ${isDark ? 'bg-[#2a2d32] border-white/10 text-gray-300 hover:bg-[#32363c]' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
          >
            <RefreshCw size={14} className={`${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Aggiorna Dati</span>
          </button>
        </div>
      </motion.header>

      <div className="flex-1 overflow-y-auto p-8 pt-6">
        <div className="max-w-6xl mx-auto space-y-8">

          <AnimatePresence mode="wait">
            {activeTab === 'general' ? (
              <motion.div
                key="general"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { label: 'Chiamate API', value: stats?.usage?.totalCalls || 0, icon: <Activity size={18} />, color: 'blue' },
                    { label: 'Token Generati', value: (stats?.usage?.totalTokens || 0).toLocaleString(), icon: <Database size={18} />, color: 'emerald' },
                    { label: 'Connessioni Attive', value: stats?.activeConnections || 0, icon: <Users size={18} />, color: 'purple' },
                    { label: 'Memorie Base', value: stats?.memory?.totalMemories || 0, icon: <Database size={18} />, color: 'rose' }
                  ].map((stat, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`p-6 rounded-2xl border transition-all ${isDark
                        ? 'bg-[#2a2d32] border-white/5 text-gray-200'
                        : 'bg-white border-gray-100 shadow-sm text-gray-700'
                        }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-2 rounded-xl ${isDark ? 'bg-white/5 text-red-400' : 'bg-red-50 text-red-600'}`}>
                          {stat.icon}
                        </div>
                        <div className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                          {stat.label}
                        </div>
                      </div>
                      <p className={`text-2xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
                    </motion.div>
                  ))}
                </div>

                {/* System Logs Section */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-[#111214] border-white/5' : 'bg-gray-900 border-gray-800'}`}
                >
                  <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/5">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1.5 mr-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                      </div>
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Live System Logs</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={logLimit}
                        onChange={(e) => setLogLimit(Number(e.target.value))}
                        className="bg-transparent border-none text-[10px] font-bold text-gray-500 uppercase outline-none cursor-pointer hover:text-gray-300"
                      >
                        <option value="20">Ultimi 20</option>
                        <option value="50">Ultimi 50</option>
                        <option value="100">Ultimi 100</option>
                      </select>
                    </div>
                  </div>
                  <div className="p-6 h-[250px] overflow-y-auto font-mono text-[11px] leading-relaxed custom-scrollbar text-gray-300">
                    {logs.length === 0 ? (
                      <div className="flex items-center justify-center h-full text-gray-600">Nessun log disponibile.</div>
                    ) : (
                      logs.map((log, idx) => {
                        const isError = log.includes('ERROR') || log.includes('[SERVICE_ERROR]') || log.includes('_ERROR');
                        const isWarning = log.includes('WARNING') || log.includes('WARN');
                        const isInfo = log.includes('INFO');

                        return (
                          <div key={idx} className="mb-1 whitespace-pre-wrap break-all border-l-2 border-transparent hover:border-white/10 pl-2 transition-colors">
                            <span className="text-gray-600 mr-2 opacity-50">[{idx + 1}]</span>
                            <span className={isError ? 'text-red-400 font-bold' : isWarning ? 'text-yellow-400' : isInfo ? 'text-blue-400' : 'text-gray-400'}>
                              {log}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </motion.div>

                {/* Lower Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-[#2a2d32] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}
                  >
                    <div className="p-6 border-b border-gray-50 dark:border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${isDark ? 'bg-white/5 text-red-400' : 'bg-red-50 text-red-600'}`}>
                          <Settings size={18} />
                        </div>
                        <h2 className={`font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>Gestione Feature</h2>
                      </div>
                    </div>
                    <div className={`divide-y ${isDark ? 'divide-white/5' : 'divide-gray-50'}`}>
                      {Object.entries(stats.features).map(([key, value]: [string, any]) => (
                        <div key={key} className={`p-5 flex items-center justify-between transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50/50'}`}>
                          <div>
                            <p className={`text-[13px] font-semibold capitalize tracking-tight ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                              {key.replace(/([A-Z])/g, ' $1').trim()}
                            </p>
                            <p className="text-[11px] text-gray-400 font-medium">Stato modulo globale</p>
                          </div>
                          <button
                            onClick={() => handleToggleFeature(key)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${value ? 'bg-red-600' : (isDark ? 'bg-white/10' : 'bg-gray-200')}`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-red-900/10 border-red-900/30' : 'bg-red-50/30 border-red-100 shadow-sm'}`}
                  >
                    <div className={`p-6 border-b flex items-center gap-3 ${isDark ? 'border-red-900/20 bg-red-900/10' : 'border-red-50 bg-red-50/50'}`}>
                      <div className="p-2 rounded-xl bg-red-600/10 text-red-600">
                        <Power size={18} />
                      </div>
                      <h2 className={`font-bold tracking-tight ${isDark ? 'text-red-400' : 'text-red-900'}`}>Integrità di Sistema</h2>
                    </div>
                    <div className="p-8 space-y-6">
                      <div className={`p-5 rounded-xl border ${isDark ? 'bg-black/20 border-red-900/20' : 'bg-white border-red-100'}`}>
                        <h3 className={`text-[13px] font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Elimina Persistenza</h3>
                        <p className={`text-[11px] font-medium mb-5 leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          Rimuovi permanentemente tutta la cronologia chat e i vettori per l'intero tenant.
                        </p>
                        <button
                          onClick={handleClearMemory}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white hover:bg-red-700 rounded-xl transition-all text-[13px] font-bold active:scale-[0.98] shadow-lg shadow-red-600/20"
                        >
                          <Trash2 size={16} />
                          Pulisci Tutti i Dati
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">
                        <span>Kernel 1.5.0</span>
                        <span className="flex items-center gap-1.5 font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Azure Sweden Central ACTIVE
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="users"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {/* Add User Bar */}
                <div className={`p-6 rounded-2xl border ${isDark ? 'bg-[#2a2d32] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input
                        type="email"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="Aggiungi email tester (es: utente@azienda.it)..."
                        className={`w-full pl-11 pr-4 py-3 rounded-xl border text-[13px] transition-all outline-none ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-red-600/50' : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-red-600/30'
                          }`}
                      />
                    </div>
                    <button
                      onClick={handleAddUser}
                      disabled={isAddingUser || !newUserEmail}
                      className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl text-[13px] font-bold hover:bg-red-700 transition-all disabled:opacity-50 active:scale-95 shadow-lg shadow-red-600/20"
                    >
                      <UserPlus size={16} />
                      Autorizza Utente
                    </button>
                  </div>
                </div>

                {/* Users Table */}
                <div className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-[#2a2d32] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-gray-500 border-white/5' : 'text-gray-400 border-gray-50'} border-b`}>
                        <th className="px-6 py-4">Utente</th>
                        <th className="px-6 py-4">Ruolo</th>
                        <th className="px-6 py-4">Stato</th>
                        <th className="px-6 py-4">Ultimo Accesso</th>
                        <th className="px-6 py-4 text-right">Azioni</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-gray-50'}`}>
                      {users.map((u) => (
                        <tr key={u.id} className={`text-[13px] ${isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50/50'} transition-colors`}>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-red-600/10 flex items-center justify-center text-red-600 font-bold overflow-hidden">
                                {u.avatar_url ? (
                                  <img src={u.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  u.display_name?.charAt(0) || 'U'
                                )}
                              </div>
                              <div>
                                <p className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{u.display_name}</p>
                                <p className="text-[11px] text-gray-500">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${u.role === 'admin' ? 'bg-purple-600/10 text-purple-600' : 'bg-gray-500/10 text-gray-500'
                              }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {u.is_active ? (
                                <><CheckCircle2 size={14} className="text-emerald-500" /><span className="text-emerald-500 font-bold text-[11px]">Attivo</span></>
                              ) : (
                                <><XCircle size={14} className="text-red-500" /><span className="text-red-500 font-bold text-[11px]">Bloccato</span></>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-500 text-[11px]">
                            {u.last_login ? new Date(u.last_login).toLocaleString() : 'Mai'}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleToggleWhitelist(u.email, u.is_active)}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all active:scale-95 ${u.is_active
                                ? (isDark ? 'bg-red-600/10 text-red-400 hover:bg-red-600/20' : 'bg-red-50 text-red-600 hover:bg-red-100')
                                : (isDark ? 'bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100')
                                }`}
                            >
                              {u.is_active ? 'Disabilita' : 'Abilita'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && <div className="p-12 text-center text-gray-500 italic">Nessun utente registrato.</div>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
