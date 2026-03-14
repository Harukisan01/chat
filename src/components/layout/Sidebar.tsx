import React from 'react';
import { Home, Search, Clock, Folder, Share2, Database, Headphones, Settings, Asterisk, Shield, HelpCircle, LifeBuoy, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { IconChatBubble } from './CustomIcons';
import { motion, AnimatePresence } from 'motion/react';
import { MeteoraLogo } from './MeteoraLogo';

const Tooltip = ({ children, text, isDark, disabled }: { children: React.ReactNode, text: string, isDark: boolean, disabled?: boolean }) => {
  const [isVisible, setIsVisible] = React.useState(false);

  if (disabled) return <>{children}</>;

  return (
    <div
      className="relative flex items-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, x: -10, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -10, scale: 0.95 }}
            transition={{ duration: 0.2, delay: 0.8, ease: "easeOut" }}
            className={`absolute left-[120%] ml-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap z-50 shadow-xl pointer-events-none backdrop-blur-xl border ${isDark
              ? 'bg-[#2a2d32]/90 text-white border-white/10 shadow-black/40'
              : 'bg-white/90 text-gray-900 border-gray-100 shadow-gray-200/50'
              }`}
          >
            {text}
            <div className={`absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rotate-45 border-l border-b ${isDark ? 'bg-[#2a2d32] border-white/10' : 'bg-white border-gray-100'
              }`} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const iconVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 }
};

const NavItem = ({ icon: Icon, active = false, onClick = () => { }, isDark = false, label, isCollapsed }: any) => (
  <Tooltip text={label} isDark={isDark} disabled={!isCollapsed}>
    <motion.button
      variants={iconVariants}
      onClick={onClick}
      className={`h-11 rounded-[14px] flex items-center transition-all duration-200 active:scale-95 px-3 gap-3 ${active
        ? (isDark ? 'bg-white/10 text-white shadow-sm' : 'bg-gray-100 text-gray-900 shadow-sm')
        : (isDark ? 'text-gray-500 hover:text-gray-300 hover:bg-white/5' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-50')
        } ${isCollapsed ? 'w-11 justify-center' : 'w-full justify-start'}`}
    >
      <div className="shrink-0">
        <Icon size={22} strokeWidth={active ? 2.5 : 2} />
      </div>
      {!isCollapsed && (
        <motion.span
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-sm font-medium whitespace-nowrap overflow-hidden"
        >
          {label}
        </motion.span>
      )}
    </motion.button>
  </Tooltip>
);

export function Sidebar({
  activeTab,
  setActiveTab,
  theme,
  user,
  isCollapsed,
  setIsCollapsed,
  onSelectSession,
  onNewChat,
}: {
  activeTab: 'chat' | 'projects' | 'admin' | 'settings' | 'help',
  setActiveTab: (tab: 'chat' | 'projects' | 'admin' | 'settings' | 'help') => void,
  theme: 'light' | 'dark',
  user?: { name?: string, avatar?: string, role?: 'admin' | 'user' },
  isCollapsed: boolean,
  setIsCollapsed: (val: boolean) => void,
  onSelectSession?: (sessionId: string) => void,
  onNewChat?: () => void,
}) {
  const isDark = theme === 'dark';
  const [logoHover, setLogoHover] = React.useState(false);
  const [showHistory, setShowHistory] = React.useState(false);
  const [sessions, setSessions] = React.useState<any[]>([]);
  const [loadingSessions, setLoadingSessions] = React.useState(false);

  const loadSessions = React.useCallback(async () => {
    setLoadingSessions(true);
    try {
      const { listSessions } = await import('../../services/api');
      const data = await listSessions(20);
      setSessions(data);
    } catch (err) {
      console.error('Failed to load sessions:', err);
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  React.useEffect(() => {
    if (showHistory && sessions.length === 0) {
      loadSessions();
    }
  }, [showHistory, loadSessions]);

  return (
    <div
      className={`flex flex-col items-center py-6 border-r h-full shrink-0 sidebar-animated ${isCollapsed ? 'w-20' : 'px-4'} ${isDark ? 'bg-[#1c1f23] border-[#2d3035]' : 'bg-white border-gray-100'}`}
      style={!isCollapsed ? { width: 'var(--sidebar-width, 16rem)' } : {}}
    >
      <div className={`w-full flex items-center mb-8 px-2 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        <Tooltip text="Meteora Home" isDark={isDark} disabled={!isCollapsed}>
          <div className="flex items-center gap-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="cursor-pointer"
              onMouseEnter={() => setLogoHover(true)}
              onMouseLeave={() => setLogoHover(false)}
              onClick={() => setActiveTab('chat')}
            >
              <div className={`w-12 h-12 flex items-center justify-center rounded-[14px] transition-colors ${isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'}`}>
                <MeteoraLogo size={32} isHovered={logoHover} />
              </div>
            </motion.div>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}
              >
                Meteora
              </motion.span>
            )}
          </div>
        </Tooltip>
        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            className={`p-1.5 rounded-full border transition-colors ${isDark ? 'border-white/10 text-gray-500 hover:text-white hover:bg-white/5' : 'border-gray-100 text-gray-400 hover:text-gray-900 hover:bg-gray-50'}`}
          >
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      <motion.div
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: 0.05, delayChildren: 0.2 }}
        className="flex flex-col gap-3 flex-1 w-full items-center"
      >
        <NavItem icon={Home} label="Chat" active={activeTab === 'chat' && !showHistory} onClick={() => { setActiveTab('chat'); setShowHistory(false); }} isDark={isDark} isCollapsed={isCollapsed} />
        <NavItem icon={Clock} label="History" active={showHistory} onClick={() => { setShowHistory(!showHistory); if (!showHistory) loadSessions(); }} isDark={isDark} isCollapsed={isCollapsed} />
        <NavItem icon={Folder} label="Projects" active={activeTab === 'projects'} onClick={() => { setActiveTab('projects'); setShowHistory(false); }} isDark={isDark} isCollapsed={isCollapsed} />
        {user?.role === 'admin' && (
          <NavItem icon={Shield} label="Admin Portal" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} isDark={isDark} isCollapsed={isCollapsed} />
        )}

        {isCollapsed && (
          <button
            onClick={() => setIsCollapsed(false)}
            className={`mt-4 w-9 h-9 flex items-center justify-center rounded-xl border transition-colors ${isDark ? 'border-white/10 text-gray-500 hover:text-white hover:bg-white/5' : 'border-gray-100 text-gray-400 hover:text-gray-900 hover:bg-gray-50'}`}
          >
            <ChevronRight size={18} />
          </button>
        )}

        {/* Session History List */}
        {!isCollapsed && showHistory && (
          <div className={`mt-3 flex-1 overflow-y-auto w-full border-t pt-3 ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between px-1 mb-2">
              <span className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Recent Chats</span>
              {onNewChat && (
                <button onClick={onNewChat} className={`p-1 rounded-md transition-colors ${isDark ? 'hover:bg-white/5 text-gray-500' : 'hover:bg-gray-100 text-gray-400'}`}>
                  <Plus size={14} />
                </button>
              )}
            </div>
            {loadingSessions ? (
              <div className={`text-xs text-center py-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Loading...</div>
            ) : sessions.length === 0 ? (
              <div className={`text-xs text-center py-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No previous chats</div>
            ) : (
              sessions.map((s: any) => (
                <button
                  key={s.id || s.session_id}
                  onClick={() => onSelectSession?.(s.id || s.session_id)}
                  className={`w-full text-left px-2 py-2 rounded-lg text-[12px] mb-0.5 truncate transition-colors ${isDark ? 'text-gray-400 hover:bg-white/5 hover:text-gray-200' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
                >
                  {s.title || s.id || s.session_id || 'Chat Session'}
                </button>
              ))
            )}
          </div>
        )}
      </motion.div>

      <motion.div
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: 0.05, delayChildren: 0.5 }}
        className="flex flex-col gap-3 items-center mt-auto w-full"
      >
        <NavItem icon={LifeBuoy} label="Help Desk" active={activeTab === 'help'} onClick={() => setActiveTab('help')} isDark={isDark} isCollapsed={isCollapsed} />
        <NavItem icon={Settings} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} isDark={isDark} isCollapsed={isCollapsed} />

        <Tooltip text={user?.name || "Account"} isDark={isDark} disabled={!isCollapsed}>
          <div className={`w-full flex items-center gap-3 p-2 rounded-xl border border-transparent transition-colors mt-2 ${!isCollapsed ? (isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50') : ''}`}>
            <motion.div variants={iconVariants} className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border border-gray-200 shadow-sm cursor-pointer hover:opacity-90 transition-opacity shrink-0">
              <img
                src={user?.avatar || "https://i.pravatar.cc/150?img=11"}
                alt="User"
                className="w-full h-full object-cover"
              />
            </motion.div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className={`text-sm font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.name || "User"}</span>
                <span className="text-[11px] text-gray-500 font-medium">{user?.role === 'admin' ? 'Administrator' : 'Premium Member'}</span>
              </div>
            )}
          </div>
        </Tooltip>
      </motion.div>
    </div>
  );
}
