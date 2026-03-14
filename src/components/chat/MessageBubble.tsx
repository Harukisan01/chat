import React, { useState } from 'react';
import { Message } from '../../types/chat';
import { MeteoraLogo } from '../layout/MeteoraLogo';
import ReactMarkdown from 'react-markdown';
import { Copy, ThumbsUp, ThumbsDown, RefreshCw, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MessageBubbleProps {
  message: Message;
  theme?: 'light' | 'dark';
  onRegenerate?: () => void;
}

export function MessageBubble({ message, theme = 'light', onRegenerate }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-8 group`}>
      <div className={`flex max-w-[90%] sm:max-w-[80%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {!isUser && (
          <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center mt-1 border shadow-sm transition-all group-hover:scale-105 ${theme === 'dark' ? 'bg-[#1c1f23] border-white/10' : 'bg-white border-gray-200'}`}>
            <MeteoraLogo size={20} showText={false} className="!gap-0" />
          </div>
        )}

        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} flex-1`}>
          <div
            className={`px-6 py-4 rounded-[22px] text-[15px] sm:text-[16px] leading-relaxed relative overflow-hidden transition-all ${isUser
              ? 'bg-red-600 text-white rounded-tr-[4px] shadow-sm'
              : (theme === 'dark'
                ? 'bg-[#1c1f23] text-gray-100 border border-white/5 shadow-md rounded-tl-[4px]'
                : 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-tl-[4px]')
              }`}
          >
            {isUser ? (
              <div className="whitespace-pre-wrap font-medium">{message.content}</div>
            ) : (
              <div className="markdown-body max-w-none">
                <ReactMarkdown
                  components={{
                    code({ inline, className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      const lang = match ? match[1] : '';
                      return !inline ? (
                        <div className="code-container my-4">
                          <div className="code-header flex justify-between items-center px-4 py-2 bg-[#2d2d2f] border-b border-[#3d3d41]">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{lang || 'code'}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(String(children));
                              }}
                              className="copy-code-btn flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
                            >
                              <Copy size={12} /> <span>Copy</span>
                            </button>
                          </div>
                          <div className="p-4 overflow-x-auto bg-[#1d1d1f]">
                            <code className={className} {...props}>
                              {children}
                            </code>
                          </div>
                        </div>
                      ) : (
                        <code className={`${className} bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-sm`} {...props}>
                          {children}
                        </code>
                      );
                    },
                    table({ children }) {
                      return (
                        <div className="table-container my-4 overflow-hidden border border-gray-100 dark:border-white/5 rounded-xl shadow-sm">
                          <table className="meteora-table w-full border-collapse text-sm">
                            {children}
                          </table>
                        </div>
                      );
                    },
                    th({ children }) {
                      return <th className="bg-gray-50 dark:bg-white/5 px-4 py-3 text-left font-bold text-gray-500 uppercase tracking-wider text-[11px] border-b border-gray-100 dark:border-white/5">{children}</th>;
                    },
                    td({ children }) {
                      return <td className="px-4 py-3 border-b border-gray-50 dark:border-white/5 text-gray-600 dark:text-gray-300">{children}</td>;
                    }
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {!isUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-1 mt-2 ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ActionButton icon={copied ? Check : Copy} title="Copy" onClick={handleCopy} active={copied} />
              <ActionButton icon={ThumbsUp} title="Good Response" />
              <ActionButton icon={ThumbsDown} title="Bad Response" />
              {onRegenerate && <ActionButton icon={RefreshCw} title="Regenerate" onClick={onRegenerate} />}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function ActionButton({ icon: Icon, title, onClick, active }: any) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded-lg transition-all active:scale-90 ${active ? 'text-green-500 bg-green-50 dark:bg-green-500/10' : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
        }`}
    >
      <Icon size={16} className="action-path-draw" />
    </button>
  );
}
