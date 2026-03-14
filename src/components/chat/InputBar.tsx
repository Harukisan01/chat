import React, { useState, useRef, useEffect } from 'react';
import { Paperclip, ChevronDown, Command } from 'lucide-react';
import { IconSend } from '../CustomIcons';
import { motion, AnimatePresence } from 'motion/react';
import { MeteoraLogo } from '../layout/MeteoraLogo';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  theme?: 'light' | 'dark';
  onFilesSelected?: (files: FileList) => void;
}

const SLASH_COMMANDS = [
  { cmd: '/status', desc: 'Check agent and system health' },
  { cmd: '/new', desc: 'Start a fresh conversation' },
  { cmd: '/compact', desc: 'Summarize older messages to save tokens' },
  { cmd: '/model', desc: 'Switch LLM provider (OpenAI, Anthropic, etc.)' },
  { cmd: '/think', desc: 'Set reasoning depth (low, medium, high)' },
  { cmd: '/usage', desc: 'View token usage and costs' },
  { cmd: '/mesh', desc: 'Decompose goal into subtasks' }
];

export function ChatInput({ onSendMessage, isLoading, theme = 'light', onFilesSelected }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [showCommands, setShowCommands] = useState(false);
  const [commandIndex, setCommandIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }

    if (message === '/') {
      setShowCommands(true);
      setCommandIndex(0);
    } else if (!message.startsWith('/')) {
      setShowCommands(false);
    }
  }, [message]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && onFilesSelected) {
      onFilesSelected(e.target.files);
      e.target.value = '';
    }
  };

  const handleSend = () => {
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim());
      setMessage('');
      setShowCommands(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showCommands) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCommandIndex((prev) => (prev + 1) % SLASH_COMMANDS.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCommandIndex((prev) => (prev - 1 + SLASH_COMMANDS.length) % SLASH_COMMANDS.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        setMessage(SLASH_COMMANDS[commandIndex].cmd + ' ');
        setShowCommands(false);
        return;
      }
      if (e.key === 'Escape') {
        setShowCommands(false);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const selectCommand = (cmd: string) => {
    setMessage(cmd + ' ');
    setShowCommands(false);
    textareaRef.current?.focus();
  };

  return (
    <div className="w-full max-w-3xl mx-auto relative">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        multiple
      />
      <AnimatePresence>
        {showCommands && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`absolute bottom-full left-0 w-full mb-2 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border overflow-hidden z-50 ${theme === 'dark' ? 'bg-[#2a2d32] border-white/10' : 'bg-white border-gray-100'}`}
          >
            <div className={`px-3 py-2 border-b flex items-center gap-2 ${theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-100'}`}>
              <Command size={14} className="text-gray-500" />
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Slash Commands</span>
            </div>
            <div className="max-h-[240px] overflow-y-auto p-1">
              {SLASH_COMMANDS.map((cmd, idx) => (
                <div
                  key={cmd.cmd}
                  onClick={() => selectCommand(cmd.cmd)}
                  onMouseEnter={() => setCommandIndex(idx)}
                  className={`px-3 py-2.5 rounded-lg cursor-pointer flex items-center justify-between transition-colors ${idx === commandIndex ? (theme === 'dark' ? 'bg-white/10' : 'bg-blue-50') : 'hover:bg-white/5'
                    }`}
                >
                  <span className={`font-mono text-sm ${idx === commandIndex ? (theme === 'dark' ? 'text-red-400 font-semibold' : 'text-blue-700 font-semibold') : (theme === 'dark' ? 'text-gray-200' : 'text-gray-900')}`}>
                    {cmd.cmd}
                  </span>
                  <span className="text-xs text-gray-500">{cmd.desc}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border p-2 pl-3 transition-all focus-within:shadow-[0_8px_30px_rgb(0,0,0,0.08)] ${theme === 'dark' ? 'bg-[#2a2d32] border-white/10' : 'bg-white border-gray-100'}`}>
        <div className="flex items-start px-3 pt-3 pb-2">
          <div className="mr-2.5 mt-0.5 shrink-0">
            <MeteoraLogo size={18} showText={false} className="!gap-0" />
          </div>
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI a question, or type '/' for commands..."
            className={`w-full resize-none outline-none placeholder:text-gray-500 min-h-[44px] text-[14px] leading-relaxed bg-transparent ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}
            rows={1}
            disabled={isLoading}
          />
        </div>
        <div className="flex items-center justify-between px-2 pb-1.5 mt-1">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[13px] font-medium transition-all active:scale-95 ${theme === 'dark' ? 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5' : 'border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}
            >
              <Paperclip size={14} /> <span className="hidden sm:inline">Attach</span>
            </button>
            <button className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[13px] font-medium transition-all active:scale-95 ${theme === 'dark' ? 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5' : 'border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
              <span className="hidden sm:inline">Writing Styles</span> <ChevronDown size={14} className="text-gray-400" />
            </button>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 cursor-pointer group active:scale-95 transition-transform">
              <div className={`w-8 h-4 rounded-full flex items-center px-0.5 transition-colors ${theme === 'dark' ? 'bg-red-800' : 'bg-red-600'}`}>
                <div className="w-3 h-3 bg-white rounded-full shadow-sm transform translate-x-4 transition-transform"></div>
              </div>
              <span className={`text-[13px] font-medium group-hover:text-red-600 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Citation</span>
            </div>
            <button
              onClick={handleSend}
              disabled={!message.trim() || isLoading}
              className={`w-9 h-9 rounded-[14px] flex items-center justify-center transition-all active:scale-95 ${message.trim() && !isLoading
                ? 'bg-red-600 text-white hover:bg-red-700 shadow-[0_4px_14px_rgba(220,38,38,0.25)]'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
            >
              <IconSend size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
