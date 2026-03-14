import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from '../layout/Sidebar';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './InputBar';
import { ProjectsView } from '../documents/ProjectsView';
import { AdminView } from '../admin/AdminView';
import { MeteoraLogo } from '../layout/MeteoraLogo';
import { Message } from '../../types/chat';
import { ChevronDown, Search, UserPlus, Plus, Code } from 'lucide-react';
import { IconChatBubble, IconMail, IconPhone, IconDoubleChat } from '../../components/CustomIcons';
import { motion } from 'motion/react';
import { fetchWithAuth, getSystemHealth, listSessions, getSessionMessages, uploadFile, compactChatHistory, getUsageStats } from '../../services/api';
import { Check, AlertCircle } from 'lucide-react';
import { AnimatePresence } from 'motion/react';

interface UploadingFile {
  id: string;
  name: string;
  size: string;
  type: string;
  progress: number;
  status: 'uploading' | 'done' | 'error';
}

interface ChatProps {
  theme: 'light' | 'dark';
  onLogout: () => void;
  user: {
    name: string;
    avatar?: string;
    role?: 'admin' | 'user';
  };
}

export default function Chat({ theme, onLogout, user }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentModel, setCurrentModel] = useState<'gemini' | 'azure'>('gemini');
  const [thinkingLevel, setThinkingLevel] = useState<'off' | 'low' | 'high'>('off');
  const [activeTab, setActiveTab] = useState<'chat' | 'projects' | 'admin' | 'settings' | 'help'>('chat');
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [healthStatus, setHealthStatus] = useState<'idle' | 'checking' | 'healthy' | 'error'>('idle');
  const [selectedModel, setSelectedModel] = useState({ name: 'Meteora Pro', desc: 'Deep and complex analysis' });
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string>(`session_${Date.now()}`);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    const trimmedContent = content.trim();

    // Handle slash commands
    if (trimmedContent.startsWith('/')) {
      const parts = trimmedContent.split(' ');
      const command = parts[0].toLowerCase();

      if (command === '/new') {
        setMessages([]);
        setCurrentSessionId(`session_${Date.now()}`);
        return;
      }

      if (command === '/compact') {
        if (messages.length === 0) return;

        setIsLoading(true);
        try {
          const history = messages.map((m) => ({
            role: m.role,
            content: m.content,
          }));
          const summary = await compactChatHistory(history, currentModel);

          setMessages([{
            id: Date.now().toString(),
            role: 'assistant',
            content: `🗜️ **Context Compacted**\n\n*Previous conversation summary:*\n${summary}`,
            timestamp: new Date(),
          }]);
        } catch (error) {
          console.error('Error compacting history:', error);
          setMessages((prev) => [...prev, {
            id: Date.now().toString(),
            role: 'assistant',
            content: '❌ Failed to compact context.',
            timestamp: new Date(),
          }]);
        } finally {
          setIsLoading(false);
        }
        return;
      }

      if (command === '/status') {
        const statusMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: '🟢 **System Status**\n- **Memory**: SQLite (Connected)\n- **Providers**: Gemini (Active), Azure OpenAI (Standby)\n- **MCP Bridge**: Disconnected',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, {
          id: (Date.now() - 1).toString(),
          role: 'user',
          content,
          timestamp: new Date(),
        }, statusMessage]);
        return;
      }

      if (command === '/usage') {
        setIsLoading(true);
        try {
          const stats = await getUsageStats();
          const usageMessage: Message = {
            id: Date.now().toString(),
            role: 'assistant',
            content: `📊 **Usage Stats**\n- **Total Calls**: ${stats.totalCalls}\n- **Tokens**: ${stats.totalTokens.toLocaleString()}\n- **Cost**: $${stats.totalCost.toFixed(4)}\n- **Avg Latency**: ${stats.avgLatency}ms`,
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, {
            id: (Date.now() - 1).toString(),
            role: 'user',
            content,
            timestamp: new Date(),
          }, usageMessage]);
        } catch (error) {
          console.error('Error fetching usage:', error);
          setMessages((prev) => [...prev, {
            id: Date.now().toString(),
            role: 'assistant',
            content: '❌ Failed to fetch usage stats.',
            timestamp: new Date(),
          }]);
        } finally {
          setIsLoading(false);
        }
        return;
      }

      if (command === '/model') {
        const newModel = parts[1]?.toLowerCase();
        let responseText = '';
        if (newModel === 'gemini' || newModel === 'azure') {
          setCurrentModel(newModel);
          responseText = `🤖 **Model Switched**: Now using \`${newModel}\`.`;
        } else {
          responseText = `🤖 **Current Model**: \`${currentModel}\`\nUse \`/model gemini\` or \`/model azure\` to switch.`;
        }

        const modelMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: responseText,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, {
          id: (Date.now() - 1).toString(),
          role: 'user',
          content,
          timestamp: new Date(),
        }, modelMessage]);
        return;
      }

      if (command === '/think') {
        const level = parts[1]?.toLowerCase();
        let responseText = '';
        if (level === 'off' || level === 'low' || level === 'high') {
          setThinkingLevel(level);
          responseText = `🧠 **Thinking Level**: Set to \`${level}\`.`;
        } else {
          responseText = `🧠 **Current Thinking Level**: \`${thinkingLevel}\`\nUse \`/think off\`, \`/think low\`, or \`/think high\` to change.`;
        }

        const thinkMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: responseText,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, {
          id: (Date.now() - 1).toString(),
          role: 'user',
          content,
          timestamp: new Date(),
        }, thinkMessage]);
        return;
      }
    }

    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const apiMessages = [...history, { role: 'user', content }];

      const userId = localStorage.getItem('user_id') || 'default';
      const response = await fetchWithAuth('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          messages: apiMessages,
          session_id: currentSessionId,
          user_id: userId,
          model: currentModel,
          thinkingLevel: thinkingLevel
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to generate response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');

      if (!reader) {
        throw new Error('Impossibile leggere la risposta dal server.');
      }

      const newAssistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, newAssistantMessage]);

      let currentContent = '';
      let buffer = '';

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() || '';

          for (const part of parts) {
            const lines = part.split('\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const dataStr = line.slice(6).trim();
                if (dataStr === '[DONE]') continue;

                try {
                  const data = JSON.parse(dataStr);
                  if (data.content) {
                    currentContent += data.content;
                    setMessages((prev) => prev.map((msg) =>
                      msg.id === newAssistantMessage.id ? { ...msg, content: currentContent } : msg
                    ));
                  }
                } catch (err) {
                  console.warn('Ignore incomplete split or parse error on SSE:', err, dataStr);
                }
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
      }

    } catch (error: any) {
      console.error('Error generating response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ **Errore di Sistema**: ${error.message}\n\nPer favore, controlla la tua connessione o riprova tra poco. Se il problema persiste, fornisci questo codice al supporto: \`ERR_CHAT_STREAM\``,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const checkHealth = async () => {
    setHealthStatus('checking');
    try {
      const data = await getSystemHealth();
      if (data.status === 'healthy' || data.status === 'ok') {
        setHealthStatus('healthy');
      } else {
        setHealthStatus('error');
      }
      setTimeout(() => setHealthStatus('idle'), 3000);
    } catch (err) {
      setHealthStatus('error');
      setTimeout(() => setHealthStatus('idle'), 3000);
    }
  };

  const handleFilesSelected = async (files: FileList) => {
    const newFiles: UploadingFile[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
      type: file.name.split('.').pop()?.toUpperCase() || 'FILE',
      progress: 0,
      status: 'uploading'
    }));

    setUploadingFiles(prev => [...prev, ...newFiles]);

    for (const fileObj of Array.from(files)) {
      const targetId = newFiles.find(f => f.name === fileObj.name)?.id;
      if (!targetId) continue;

      try {
        await uploadFile(fileObj);
        setUploadingFiles(prev => prev.map(f =>
          f.id === targetId ? { ...f, progress: 100, status: 'done' } : f
        ));
        setTimeout(() => {
          setUploadingFiles(prev => prev.filter(f => f.id !== targetId));
        }, 5000);
      } catch (err) {
        console.error('Upload failed:', err);
        setUploadingFiles(prev => prev.map(f =>
          f.id === targetId ? { ...f, status: 'error' } : f
        ));
      }
    }
  };

  const removeFile = (id: string) => {
    setUploadingFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSelectSession = async (sessionId: string) => {
    try {
      const sessionMessages = await getSessionMessages(sessionId);
      const formatted: Message[] = sessionMessages.map((m: any, i: number) => ({
        id: `${sessionId}-${i}`,
        role: m.role as 'user' | 'assistant',
        content: m.content,
        timestamp: new Date(m.created_at || Date.now()),
      }));
      setMessages(formatted);
      setCurrentSessionId(sessionId);
      setActiveTab('chat');
    } catch (err) {
      console.error('Failed to load session:', err);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentSessionId(`session_${Date.now()}`);
  };

  return (
    <div className={`h-[100dvh] p-0 md:p-8 flex items-center justify-center font-sans ${theme === 'dark' ? 'bg-[#111214]' : 'bg-[#F3F3F3]'}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className={`w-full h-full md:max-w-none 4k:max-w-none md:max-h-[90vh] 4k:max-h-[95vh] md:rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] overflow-hidden flex border-0 md:border relative ${theme === 'dark' ? 'bg-[#1c1f23] border-[#2d3035]' : 'bg-white border-gray-200/60'}`}
      >
        {/* Desktop Sidebar */}
        <div className="hidden md:block h-full shrink-0">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={(tab) => {
              setActiveTab(tab);
            }}
            theme={theme}
            user={user}
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
            onSelectSession={handleSelectSession}
            onNewChat={handleNewChat}
          />
        </div>

        {/* Mobile Sidebar Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] md:hidden"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 w-72 z-[101] md:hidden"
              >
                <Sidebar
                  activeTab={activeTab}
                  setActiveTab={(tab) => {
                    setActiveTab(tab);
                    setIsMobileMenuOpen(false);
                  }}
                  theme={theme}
                  user={user}
                  isCollapsed={false}
                  setIsCollapsed={() => { }}
                  onSelectSession={(id) => {
                    handleSelectSession(id);
                    setIsMobileMenuOpen(false);
                  }}
                  onNewChat={() => {
                    handleNewChat();
                    setIsMobileMenuOpen(false);
                  }}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        {activeTab === 'projects' ? (
          <ProjectsView />
        ) : activeTab === 'admin' ? (
          <AdminView theme={theme} user={user} />
        ) : activeTab === 'settings' ? (
          <div className="flex-1 flex items-center justify-center text-gray-500">Settings View Placeholder</div>
        ) : activeTab === 'help' ? (
          <div className="flex-1 flex items-center justify-center text-gray-500">Help Desk / Ticket System Placeholder</div>
        ) : (
          <div className={`flex-1 flex flex-col h-full relative overflow-hidden ${theme === 'dark' ? 'bg-[#1c1f23]' : 'bg-white'}`}>
            {/* Header */}
            <motion.header
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="h-16 flex items-center justify-between px-4 md:px-8 shrink-0 border-b md:border-none border-gray-100"
            >
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="md:hidden p-2 -ml-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg active:scale-95 transition-transform"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                </button>

                {/* AI Model Switcher */}
                <div className="model-switcher-wrapper relative">
                  <button
                    onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                    className={`model-btn flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[13px] font-medium transition-all shadow-sm active:scale-95 ${isModelDropdownOpen ? 'active' : ''
                      } ${theme === 'dark' ? 'bg-[#1c1f23] border-white/10 text-gray-300' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                  >
                    <MeteoraLogo size={14} showText={false} className="!gap-0" />
                    <span>{selectedModel.name}</span>
                    <ChevronDown size={14} className={`text-gray-400 transition-transform ${isModelDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isModelDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="model-dropdown"
                      >
                        {[
                          { name: 'Meteora Fast', desc: 'Quick responses for daily tasks' },
                          { name: 'Meteora Pro', desc: 'Deep and complex analysis' }
                        ].map((model) => (
                          <div
                            key={model.name}
                            onClick={() => {
                              setSelectedModel(model);
                              setIsModelDropdownOpen(false);
                            }}
                            className={`model-option ${selectedModel.name === model.name ? 'active' : ''}`}
                          >
                            <div className="model-name">
                              {model.name}
                              {selectedModel.name === model.name && <Check size={14} className="text-red-500" />}
                            </div>
                            <div className="model-desc">{model.desc}</div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                {/* Status Button */}
                <button
                  onClick={checkHealth}
                  disabled={healthStatus === 'checking'}
                  className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[13px] font-medium transition-all active:scale-95 ${healthStatus === 'healthy' ? 'bg-green-50 border-green-200 text-green-700' :
                    healthStatus === 'error' ? 'bg-red-50 border-red-200 text-red-700' :
                      theme === 'dark' ? 'bg-[#1c1f23] border-white/10 text-gray-400' : 'bg-white border-gray-200 text-gray-500'
                    }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${healthStatus === 'healthy' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' :
                    healthStatus === 'error' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' :
                      healthStatus === 'checking' ? 'bg-yellow-500 animate-pulse' :
                        theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
                    }`} />
                  {healthStatus === 'checking' ? 'Checking' :
                    healthStatus === 'healthy' ? 'Online' :
                      healthStatus === 'error' ? 'Error' : 'Status'}
                </button>

                <button onClick={onLogout} className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-[13px] font-medium transition-colors hover:bg-gray-50 dark:hover:bg-white/5 active:scale-95">
                  Logout
                </button>
                <button
                  onClick={handleNewChat}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-[13px] font-medium transition-all shadow-sm active:scale-95 ${theme === 'dark' ? 'bg-red-800 hover:bg-red-900' : 'bg-red-600 hover:bg-red-700'}`}
                >
                  <Plus size={14} /> <span className="hidden sm:inline">New Thread</span>
                </button>
              </div>
            </motion.header>

            {/* Chat Area */}
            <main className="flex-1 flex flex-col overflow-hidden">
              {messages.length === 0 ? (
                <div className="flex-1 overflow-y-auto flex flex-col items-center pt-12 px-6 pb-20">
                  <div className={`flex flex-col items-center justify-center mb-8 w-full mt-6 scale-90 sm:scale-100 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    <MeteoraLogo showText={true} isHovered={true} />
                  </div>

                  <h1 className={`text-[28px] md:text-[36px] items-center flex flex-col leading-[1.2] font-semibold text-center mb-10 tracking-tight shrink-0 px-4 transition-colors ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                      Good Afternoon, {user.name.split(' ')[0]}
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    >
                      What's on <span className="text-red-600">your mind?</span>
                    </motion.div>
                  </h1>

                  <motion.div
                    layoutId="chat-input-wrapper"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", bounce: 0.15, duration: 0.6 }}
                    className="chat-container-fluid shrink-0 px-4 md:px-0 mb-12"
                  >
                    {uploadingFiles.length > 0 && (
                      <div className="mb-4 space-y-2">
                        {uploadingFiles.map(file => (
                          <div key={file.id} className={`file-item ${file.status}`}>
                            <div className="file-progress-bg" style={{ width: `${file.progress}%` }}></div>
                            <div className="file-content flex items-center w-full gap-3 relative z-10 px-1">
                              <div className="file-badge">{file.type}</div>
                              <div className="flex-grow">
                                <div className={`text-[13px] font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{file.name}</div>
                                <div className="text-[11px] text-gray-400 font-medium">{file.size}</div>
                              </div>
                              <div className="flex items-center gap-2">
                                {file.status === 'done' && <Check size={16} className="text-green-500" />}
                                {file.status === 'error' && <AlertCircle size={16} className="text-red-500" />}
                                <button onClick={() => removeFile(file.id)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                  <Plus size={16} className="rotate-45" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} theme={theme} onFilesSelected={handleFilesSelected} />
                  </motion.div>

                  <div className="w-full max-w-[800px] shrink-0 px-4 md:px-0 hidden sm:block">
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, delay: 0.7 }}
                      className={`text-[11px] font-semibold tracking-[0.15em] uppercase mb-5 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}
                    >
                      Quick actions
                    </motion.p>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {[
                        { text: 'Write a to-do list for a personal project', icon: <IconChatBubble size={18} /> },
                        { text: 'Generate an email to reply to a job offer', icon: <IconMail size={18} /> },
                        { text: 'Summarize this article in one paragraph', icon: <IconDoubleChat size={18} /> },
                        { text: 'How does AI work in a technical capacity', icon: <Code size={18} /> }
                      ].map((item, i) => (
                        <motion.button
                          key={i}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.6, delay: 0.8 + (i * 0.05) }}
                          onClick={() => handleSendMessage(item.text)}
                          className={`flex flex-col justify-between p-5 h-[120px] rounded-2xl text-left group border transition-all active:scale-95 ${theme === 'dark'
                            ? 'bg-[#2a2d32] border-white/5 hover:bg-[#32363c] text-gray-200'
                            : 'bg-gray-50 border-gray-100 hover:bg-gray-100/80 text-gray-700'
                            }`}
                        >
                          <span className="text-[13px] leading-snug font-medium transition-colors group-hover:text-red-500">{item.text}</span>
                          <div className={`transition-colors ${theme === 'dark' ? 'text-gray-500 group-hover:text-red-400' : 'text-gray-400 group-hover:text-red-500'}`}>
                            {item.icon}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col overflow-hidden">
                  <div className="flex-1 overflow-y-auto scroll-smooth px-4 py-8">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="chat-container-fluid"
                    >
                      {messages.map((msg) => (
                        <MessageBubble key={msg.id} message={msg} theme={theme} />
                      ))}
                      {isLoading && (
                        <div className="flex justify-start mb-8">
                          <div className="flex max-w-[75%] gap-4 flex-row">
                            <div className={`shrink-0 w-8 h-8 rounded-[12px] flex items-center justify-center mt-1 shadow-sm border ${theme === 'dark' ? 'bg-[#2a2d32] border-white/10' : 'bg-gray-100 border-gray-200/50'}`}>
                              <MeteoraLogo size={16} showText={false} className="!gap-0" />
                            </div>
                            <div className="flex flex-col items-start">
                              <div className={`px-5 py-4 rounded-[24px] flex items-center gap-3 border shadow-sm rounded-tl-[8px] ${theme === 'dark' ? 'bg-[#2a2d32] border-white/5' : 'bg-white border-gray-100/80'}`}>
                                <svg className="w-5 h-5" viewBox="0 0 100 85">
                                  <path className="think-path-main" d="M50 5 L95 80 L78 80 L50 35 L22 80 L5 80 Z" />
                                </svg>
                                <span className="text-[13px] text-gray-400 font-medium italic">Meteora sta analizzando...</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </motion.div>
                  </div>
                  <div className={`shrink-0 pt-2 pb-6 md:pt-4 md:pb-8 px-4 relative z-10 w-full ${theme === 'dark' ? 'bg-[#1c1f23]' : 'bg-white'}`}>
                    <motion.div
                      layoutId="chat-input-wrapper"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.8 }}
                      className="chat-container-fluid"
                    >
                      {uploadingFiles.length > 0 && (
                        <div className="mb-4 space-y-2 px-2">
                          {uploadingFiles.map(file => (
                            <div key={file.id} className={`file-item ${file.status}`}>
                              <div className="file-progress-bg" style={{ width: `${file.progress}%` }}></div>
                              <div className="file-content flex items-center w-full gap-3 relative z-10 px-1">
                                <div className="file-badge">{file.type}</div>
                                <div className="flex-grow">
                                  <div className={`text-[13px] font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{file.name}</div>
                                  <div className="text-[11px] text-gray-400 font-medium">{file.size}</div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {file.status === 'done' && <Check size={16} className="text-green-500" />}
                                  {file.status === 'error' && <AlertCircle size={16} className="text-red-500" />}
                                  <button onClick={() => removeFile(file.id)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <Plus size={16} className="rotate-45" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} theme={theme} onFilesSelected={handleFilesSelected} />
                    </motion.div>
                  </div>
                </div>
              )}
            </main>
          </div>
        )
        }
      </motion.div >
    </div >
  );
}
