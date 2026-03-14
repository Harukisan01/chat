import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface PolicyModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    theme: 'light' | 'dark';
}

export default function PolicyModal({ isOpen, onClose, title, theme }: PolicyModalProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                    {/* Backdrop con Blur morbido stile Meteora */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className={`absolute inset-0 backdrop-blur-md ${theme === 'dark' ? 'bg-black/60' : 'bg-white/40'
                            }`}
                    />

                    {/* Finestra Modale */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className={`relative w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col rounded-2xl shadow-2xl border ${theme === 'dark'
                                ? 'bg-[#2a2d32]/90 border-white/10 text-gray-200'
                                : 'bg-white/95 border-black/10 text-gray-800'
                            } backdrop-blur-xl`}
                    >
                        {/* Header fisso */}
                        <div className={`flex items-center justify-between p-6 border-b ${theme === 'dark' ? 'border-white/10' : 'border-black/5'
                            }`}>
                            <h2 className="text-2xl font-semibold tracking-wide">{title}</h2>
                            <button
                                onClick={onClose}
                                className={`p-2 rounded-full transition-colors ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
                                    }`}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Contenuto scrollabile */}
                        <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1 space-y-6 text-sm leading-relaxed">
                            <p>
                                <strong>1. Introduzione e Accettazione</strong><br />
                                Benvenuti su Meteora Chat-Bot. Accedendo o utilizzando il nostro servizio, accetti di essere vincolato dalle disposizioni di questo documento. Questo testo è <em>provvisorio (dummy text)</em> e verrà sostituito dal legale in futuro. Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Nullam id dolor id nibh ultricies vehicula ut id elit.
                            </p>

                            <p>
                                <strong>2. Trattamento dei Dati Personali</strong><br />
                                La tua privacy è importante per noi. Vestibulum id ligula porta felis euismod semper. Curabitur blandit tempus porttitor. Morbi leo risus, porta ac consectetur ac, vestibulum at eros. Donec id elit non mi porta gravida at eget metus.
                            </p>

                            <p>
                                <strong>3. Uso Accettabile del Servizio</strong><br />
                                L'utente si impegna a utilizzare il bot per scopi leciti. Cras mattis consectetur purus sit amet fermentum. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum.
                            </p>

                            <p>
                                <strong>4. Limitazione di Responsabilità</strong><br />
                                Meteora fornisce il servizio "così com'è". Nulla vitae elit libero, a pharetra augue. Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Maecenas sed diam eget risus varius blandit sit amet non magna.
                            </p>

                            <p>
                                <strong>5. Modifiche ai Termini</strong><br />
                                Ci riserviamo il diritto di aggiornare questi termini in qualsiasi momento. Cras justo odio, dapibus ac facilisis in, egestas eget quam. Vestibulum id ligula porta felis euismod semper.
                            </p>
                        </div>

                        {/* Footer fisso */}
                        <div className={`p-4 border-t flex justify-end ${theme === 'dark' ? 'border-white/10' : 'border-black/5'
                            }`}>
                            <button
                                onClick={onClose}
                                className="px-6 py-2.5 bg-[#1a69ff] hover:bg-[#0055ff] text-white font-medium rounded-lg transition-colors"
                            >
                                Ho capito
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
