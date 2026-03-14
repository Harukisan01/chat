import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Fingerprint, Globe, Sun, Moon, AlertCircle, X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginNewProps {
    onLoginSuccess: (token: string, user: any) => void;
    theme: 'light' | 'dark';
    setTheme: (t: 'light' | 'dark') => void;
}

export default function LoginNew({ onLoginSuccess, theme, setTheme }: LoginNewProps) {
    const [isLoading, setIsLoading] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [view, setView] = useState<'main' | 'help' | 'legal'>('main');
    const [legalType, setLegalType] = useState<'privacy' | 'terms'>('privacy');
    const [isShaking, setIsShaking] = useState(false);
    const [ticketStatus, setTicketStatus] = useState<'idle' | 'sending' | 'success'>('idle');

    const ticketFormRef = useRef<HTMLFormElement>(null);

    const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

    const legalDocs = {
        privacy: {
            title: "Privacy Policy",
            content: (
                <>
                    <h4>1. Data Collection</h4>
                    <p>We collect information you provide directly to us when you use our services, including when you create an account, update your profile, or contact customer support.</p>
                    <h4>2. Use of Information</h4>
                    <p>We use the information we collect to provide, maintain, and improve our services, as well as to develop new ones. We also use it to communicate with you.</p>
                    <h4>3. Data Security</h4>
                    <p>We implement appropriate technical and organizational measures to protect your personal data against unauthorized or unlawful processing, accidental loss, destruction, or damage.</p>
                    <h4>4. Your Rights</h4>
                    <p>Under GDPR, you have the right to access, rectify, or erase your personal data, as well as the right to restrict or object to certain processing activities.</p>
                </>
            )
        },
        terms: {
            title: "Terms of Service",
            content: (
                <>
                    <h4>1. Acceptance of Terms</h4>
                    <p>By accessing or using our services, you agree to be bound by these Terms. If you do not agree to these Terms, you may not access or use the services.</p>
                    <h4>2. User Responsibilities</h4>
                    <p>You are responsible for safeguarding your account password and for any activities or actions under your account. You agree not to disclose your password to any third party.</p>
                    <h4>3. Acceptable Use</h4>
                    <p>You agree not to use the services for any illegal or unauthorized purpose. You must not, in the use of the service, violate any laws in your jurisdiction.</p>
                    <h4>4. Termination</h4>
                    <p>We may terminate or suspend your access to our services immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
                </>
            )
        }
    };

    const handleMicrosoftLogin = async () => {
        setError(null);
        setIsLoading('microsoft');
        setIsShaking(false);

        try {
            const redirectUri = `${window.location.origin}/auth/callback`;
            const response = await fetch(`/api/auth/microsoft/url?redirectUri=${encodeURIComponent(redirectUri)}`);

            if (!response.ok) throw new Error('Connessione fallita');

            const { url } = await response.json();
            const authWindow = window.open(url, 'oauth_popup', 'width=600,height=700');

            if (!authWindow) throw new Error('Consenti i popup per autenticarti');

            // Note: The parent (App.tsx) handles the 'message' event for the code exchange
            // But for this component, we'll keep the loading state until view changes (unmount)
            // or timeout/error occurs.
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
            setIsShaking(true);
            setIsLoading(null);
            setTimeout(() => setIsShaking(false), 500);
        }
    };

    const handleTicketSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ticketFormRef.current?.checkValidity()) {
            ticketFormRef.current?.reportValidity();
            return;
        }

        setTicketStatus('sending');

        // Simulate API Call
        setTimeout(() => {
            setTicketStatus('success');
            setTimeout(() => {
                setView('main');
                setTicketStatus('idle');
            }, 2000);
        }, 1500);
    };

    const openLegal = (type: 'privacy' | 'terms') => {
        setLegalType(type);
        setView('legal');
    };

    return (
        <div className={`min-h-screen flex items-center justify-center transition-colors duration-500 bg-[var(--apple-bg)] p-4 md:p-6 font-sans`}>

            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                className="fixed top-6 right-6 w-11 h-11 rounded-full flex items-center justify-center z-50 transition-all hover:scale-105 bg-[var(--apple-card-bg)] border border-[var(--apple-card-border)] backdrop-blur-md shadow-sm text-[var(--apple-text)]"
            >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            <div className="relative w-full max-w-[900px] h-[100vh] md:h-[600px] flex items-center justify-center bg-[var(--wrapper-bg)] overflow-hidden md:rounded-[28px] shadow-2xl transition-all duration-500">

                {/* Mountain SVG Background */}
                <svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 left-0 w-full h-full z-0 pointer-events-none" aria-hidden="true">
                    <rect width="1000" height="400" fill="var(--wrapper-bg)" />
                    <path d="M 0 350 L 60 320 L 120 340 L 200 310 L 270 280 L 320 220 L 360 170 L 390 190 L 420 210 L 470 120 L 520 180 L 580 40 L 620 90 L 650 140 L 720 130 L 800 200 L 880 230 L 950 280 L 1050 290 L 1200 300 L 1200 400 L 0 400 Z" fill={theme === 'dark' ? "#1a1e26" : "#242831"} />
                    <polygon points="360,170 320,220 340,230 310,270 350,250 365,280 380,230" fill="#9096a1" />
                    <polygon points="360,170 380,230 365,280 380,290 410,240 390,190" fill="#d3d7df" />
                    <path d="M 390 280 C 450 260, 500 240, 600 200 L 750 150 L 780 160 L 700 190 C 600 230, 500 280, 420 320 C 350 350, 250 380, 150 380 L 130 365 C 250 365, 330 310, 390 280 Z" fill="#d3d7df" />
                    <path d="M 650 300 C 700 270, 750 250, 800 230 L 780 260 C 740 270, 690 300, 630 320 Z" fill="#9096a1" />
                    <g className="lit-peaks">
                        <polygon points="470,120 430,160 450,170 410,220 440,230 470,180" fill="#ff525c" />
                        <polygon points="470,120 470,180 440,230 480,250 520,180" fill="#d33e48" />
                        <polygon points="580,40 530,110 550,130 510,180 550,200 570,140 590,160" fill="#ff525c" />
                        <polygon points="580,40 590,160 570,140 550,200 600,280 630,200 610,110 620,90" fill="#d33e48" />
                        <polygon points="570,140 550,200 570,250 590,180" fill="#9f2b35" />
                        <polygon points="580,40 610,80 590,100" fill="#ff7a82" />
                    </g>
                </svg>

                {/* Main Card */}
                <div className={`relative z-10 w-[336px] min-h-[440px] flex flex-col items-center justify-center p-11 rounded-[24px] bg-[var(--apple-card-bg)] backdrop-blur-[25px] border border-[var(--apple-card-border)] shadow-xl transition-all duration-300 ${isShaking ? 'shake-animation' : ''}`}>

                    <svg className="w-12 h-12 mb-4 ai-pulse" viewBox="0 0 100 85">
                        <path
                            className="fill-none stroke-[var(--brand-red)] stroke-[2.5] join-round"
                            style={{ strokeDasharray: 260, strokeDashoffset: 0, fill: 'var(--brand-red)' }}
                            d="M50 5 L95 80 L78 80 L50 35 L22 80 L5 80 Z"
                        />
                    </svg>

                    <h1 className="text-xl font-semibold flex items-center justify-center gap-2 text-[var(--apple-text)]">
                        Meteora
                    </h1>
                    <p className="text-sm text-[var(--apple-text-muted)] mt-1 mb-8">Sign in to activate your workspace</p>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="w-full flex items-center gap-2 text-[#ff3b30] text-[13px] font-medium mb-6 bg-[#ff3b3010] p-3 rounded-xl border border-[#ff3b3020]"
                                role="alert"
                                aria-live="assertive"
                            >
                                <AlertCircle size={16} />
                                <span>{error}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button
                        onClick={handleMicrosoftLogin}
                        disabled={isLoading !== null}
                        className="group relative w-full h-[46px] flex items-center justify-center gap-3 bg-[var(--btn-bg)] text-[var(--btn-text)] text-[14px] font-semibold border-none rounded-full shadow-sm ring-1 ring-[#00000005] hover:ring-[var(--brand-red)] hover:text-[var(--brand-red)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none"
                    >
                        {isLoading === 'microsoft' ? (
                            <Loader2 className="animate-spin" size={18} />
                        ) : (
                            <>
                                <svg width="18" height="18" viewBox="0 0 21 21">
                                    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                                    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                                    <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                                    <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
                                </svg>
                                <span>Sign in with Microsoft</span>
                            </>
                        )}
                    </button>

                    <div className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2">
                        <button onClick={() => openLegal('privacy')} className="text-[12px] font-semibold text-[var(--apple-text)] opacity-70 hover:opacity-100 hover:text-[var(--brand-red)] transition-all">Privacy Policy</button>
                        <button onClick={() => openLegal('terms')} className="text-[12px] font-semibold text-[var(--apple-text)] opacity-70 hover:opacity-100 hover:text-[var(--brand-red)] transition-all">Terms of Service</button>
                        <button onClick={() => setView('help')} className="text-[12px] font-semibold text-[var(--apple-text)] opacity-70 hover:opacity-100 hover:text-[var(--brand-red)] transition-all">Need Help?</button>
                    </div>
                </div>
            </div>

            {/* Support Modal */}
            <AnimatePresence>
                {view === 'help' && (
                    <div className="fixed inset-0 z-100 flex items-center justify-center p-5">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setView('main')}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-[380px] bg-[var(--modal-bg)] backdrop-blur-[30px] border border-[var(--apple-card-border)] rounded-[24px] p-8 shadow-2xl"
                        >
                            <button onClick={() => setView('main')} className="absolute top-5 right-5 p-1 text-[var(--apple-text-muted)] hover:text-[var(--apple-text)] transition-colors">
                                <X size={20} />
                            </button>

                            <h2 className="text-xl font-semibold text-[var(--apple-text)]">Support Ticket</h2>
                            <p className="text-[13px] text-[var(--apple-text-muted)] mt-1 mb-6">Describe your login issue below</p>

                            <form ref={ticketFormRef} onSubmit={handleTicketSubmit} className="space-y-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[11px] font-bold text-[var(--apple-text-muted)] uppercase tracking-wider pl-1">Corporate Email</label>
                                    <input type="email" required placeholder="name@company.com" className="w-full bg-[var(--input-bg)] border border-[var(--border-light)] rounded-[12px] px-4 py-3 text-[14px] text-[var(--apple-text)] outline-none focus:ring-2 focus:ring-[var(--brand-red)]/30 transition-all" />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[11px] font-bold text-[var(--apple-text-muted)] uppercase tracking-wider pl-1">Client Code</label>
                                    <input type="text" required placeholder="e.g. CLI-12345" className="w-full bg-[var(--input-bg)] border border-[var(--border-light)] rounded-[12px] px-4 py-3 text-[14px] text-[var(--apple-text)] outline-none focus:ring-2 focus:ring-[var(--brand-red)]/30 transition-all" />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[11px] font-bold text-[var(--apple-text-muted)] uppercase tracking-wider pl-1">Issue Category</label>
                                    <select required className="w-full bg-[var(--input-bg)] border border-[var(--border-light)] rounded-[12px] px-4 py-3 text-[14px] text-[var(--apple-text)] outline-none focus:ring-2 focus:ring-[var(--brand-red)]/30 transition-all">
                                        <option value="" disabled selected>Select an issue...</option>
                                        <option value="auth">Authenticator App not working</option>
                                        <option value="locked">Account Locked</option>
                                        <option value="other">Other issue</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[11px] font-bold text-[var(--apple-text-muted)] uppercase tracking-wider pl-1">Description</label>
                                    <textarea required placeholder="Please provide details about the error..." className="w-full bg-[var(--input-bg)] border border-[var(--border-light)] rounded-[12px] px-4 py-3 text-[14px] text-[var(--apple-text)] outline-none focus:ring-2 focus:ring-[var(--brand-red)]/30 transition-all min-h-[80px]" />
                                </div>

                                <button
                                    type="submit"
                                    disabled={ticketStatus !== 'idle'}
                                    className="w-full h-11 bg-[var(--brand-red)] text-white font-semibold rounded-full hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-[var(--brand-red)]/20 disabled:opacity-50"
                                >
                                    {ticketStatus === 'sending' ? <Loader2 className="animate-spin mx-auto" size={20} /> : ticketStatus === 'success' ? '✓ Submitted' : 'Send Request'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Legal Modal */}
            <AnimatePresence>
                {view === 'legal' && (
                    <div className="fixed inset-0 z-100 flex items-center justify-center p-5">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setView('main')}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-[500px] bg-[var(--modal-bg)] backdrop-blur-[30px] border border-[var(--apple-card-border)] rounded-[24px] p-8 shadow-2xl"
                        >
                            <button onClick={() => setView('main')} className="absolute top-5 right-5 p-1 text-[var(--apple-text-muted)] hover:text-[var(--apple-text)] transition-colors">
                                <X size={20} />
                            </button>

                            <h2 className="text-xl font-semibold text-[var(--apple-text)] mb-6">{legalDocs[legalType].title}</h2>

                            <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar text-[var(--apple-text)] text-[14px] leading-relaxed">
                                <div className="space-y-4">
                                    {legalDocs[legalType].content}
                                </div>
                            </div>

                            <button
                                onClick={() => setView('main')}
                                className="w-full mt-8 h-11 bg-[var(--input-bg)] text-[var(--apple-text)] font-semibold rounded-full border border-[var(--border-light)] hover:bg-[var(--border-light)] transition-all"
                            >
                                Accept & Close
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
