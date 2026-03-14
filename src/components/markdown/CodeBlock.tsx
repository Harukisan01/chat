import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
    language: string;
    value: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, value }) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    // Format language name for display (e.g., "typescript" -> "TypeScript")
    const displayLanguage = language ? language.charAt(0).toUpperCase() + language.slice(1) : 'Text';

    return (
        <div className="my-4 rounded-lg overflow-hidden bg-[#1E1E1E] font-mono text-[13px] leading-relaxed border border-white/5">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#2D2D2D] text-[#B4B4B4] select-none">
                <span className="text-xs font-medium">{displayLanguage}</span>
                <button
                    onClick={handleCopy}
                    className="flex items-center justify-center p-1 rounded hover:text-white transition-colors"
                    aria-label="Copy code"
                    title="Copy code"
                >
                    {isCopied ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                        <Copy className="w-4 h-4" />
                    )}
                </button>
            </div>

            {/* Code Area */}
            <div className="p-4 overflow-x-auto">
                <SyntaxHighlighter
                    language={language}
                    style={vscDarkPlus}
                    showLineNumbers={false}
                    customStyle={{
                        margin: 0,
                        padding: 0,
                        background: 'transparent',
                        fontSize: '13px',
                        lineHeight: '1.5',
                    }}
                    codeTagProps={{
                        style: {
                            fontFamily: 'var(--font-mono)',
                        }
                    }}
                >
                    {value || ''}
                </SyntaxHighlighter>
            </div>
        </div>
    );
};
