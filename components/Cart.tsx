import React, { useState } from 'react';
import { X, ShoppingCart, Trash2, CreditCard, CheckCircle, Loader, Smartphone, Building, QrCode, ChevronLeft, Lock, ArrowRight } from 'lucide-react';
import { useCart } from '../CartContext';

export const CartDrawer = ({ onGoToSummary }: { onGoToSummary: () => void }) => {
    const { items, removeFromCart, total, isCartOpen, setIsCartOpen } = useCart();

    if (!isCartOpen) return null;

    return (
        <>
            <div className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
            <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
                <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <ShoppingCart size={24} className="text-cyan-400" />
                        <h2 className="text-xl font-black tracking-wide">MY CART</h2>
                    </div>
                    <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                            <ShoppingCart size={64} className="mb-4 opacity-20" />
                            <p>Your cart is empty.</p>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.cartId} className="flex gap-4 p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                                <img src={item.image} alt={item.name} className="w-16 h-16 object-contain bg-slate-50 rounded-lg" />
                                <div className="flex-1">
                                    <h4 className="font-bold text-slate-800">{item.name}</h4>
                                    <p className="text-cyan-600 font-mono text-sm">RM {parseFloat(item.price).toFixed(2)} x {item.quantity}</p>
                                </div>
                                <button onClick={() => removeFromCart(item.cartId)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={18} /></button>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 bg-white border-t border-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                    <div className="flex justify-between items-center mb-6">
                        <span className="text-slate-500 font-bold">Total</span>
                        <span className="text-3xl font-black text-slate-900">RM {total.toFixed(2)}</span>
                    </div>
                    <button 
                        disabled={items.length === 0}
                        onClick={() => { setIsCartOpen(false); onGoToSummary(); }}
                        className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-600 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
                    >
                        <span>View Summary</span>
                        <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        </>
    );
};

export const PaymentModal = ({ onClose }: { onClose: () => void }) => {
    const { total, clearCart } = useCart();
    const [step, setStep] = useState<'select' | 'details' | 'processing' | 'success'>('select');
    const [selectedMethod, setSelectedMethod] = useState('');
    const [selectedBank, setSelectedBank] = useState('');

    const handleSelectMethod = (method: string) => { setSelectedMethod(method); setStep('details'); };
    const handleConfirmPayment = () => { setStep('processing'); setTimeout(() => setStep('success'), 2500); };

    const handleFinish = () => {
        clearCart();
        onClose();
    };

    const renderDetails = () => {
        switch (selectedMethod) {
            case 'Card':
                return (
                    <div className="space-y-4 text-left">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Card Number</label>
                            <div className="relative">
                                <CreditCard className="absolute left-3 top-3 text-slate-400" size={18} />
                                <input type="text" placeholder="0000 0000 0000 0000" className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:border-cyan-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                );
            case 'QR':
            case 'TNG':
                return (
                    <div className="flex flex-col items-center space-y-4">
                        <div className="bg-white p-4 rounded-xl border-2 border-slate-100 shadow-inner">
                             <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=JidoBudiPayment-${total}-${Date.now()}`} alt="Payment QR" className="mix-blend-multiply w-[150px] h-[150px]" />
                        </div>
                        <p className="text-sm text-slate-500 text-center">Scan with your banking app to pay <strong>RM {total.toFixed(2)}</strong></p>
                    </div>
                );
            case 'FPX':
                return (
                    <div className="space-y-4 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase">Select Bank</label>
                        <select 
                            className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:border-cyan-500 transition-colors"
                            onChange={(e) => setSelectedBank(e.target.value)}
                            value={selectedBank}
                        >
                            <option value="">-- Choose Bank --</option>
                            <option value="maybank2u">Maybank2u</option>
                            <option value="cimbclicks">CIMB Clicks</option>
                        </select>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-3xl p-8 text-center shadow-2xl animate-in zoom-in duration-300 relative overflow-hidden flex flex-col max-h-[90vh]">
                {step !== 'success' && (
                    <div className="mb-6 flex items-center justify-center relative min-h-[32px]">
                        {step === 'details' && (
                            <button onClick={() => setStep('select')} className="absolute left-0 p-2 -ml-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
                                <ChevronLeft size={20} />
                            </button>
                        )}
                        <h3 className="text-xl font-black text-slate-800">
                            {step === 'select' ? 'Checkout' : step === 'processing' ? 'Processing...' : `Pay via ${selectedMethod}`}
                        </h3>
                    </div>
                )}

                {step === 'select' && (
                    <div className="space-y-4">
                        <p className="text-slate-500 mb-4">Total Amount: <span className="font-bold text-slate-900">RM {total.toFixed(2)}</span></p>
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => handleSelectMethod('Card')} className="p-4 rounded-xl border-2 border-slate-100 hover:border-cyan-400 hover:bg-cyan-50 transition-all flex flex-col items-center gap-2 group">
                                <CreditCard size={32} />
                                <span className="font-bold text-sm">Card</span>
                            </button>
                            <button onClick={() => handleSelectMethod('FPX')} className="p-4 rounded-xl border-2 border-slate-100 hover:border-cyan-400 hover:bg-cyan-50 transition-all flex flex-col items-center gap-2 group">
                                <Building size={32} />
                                <span className="font-bold text-sm">Banking</span>
                            </button>
                            <button onClick={() => handleSelectMethod('TNG')} className="p-4 rounded-xl border-2 border-slate-100 hover:border-cyan-400 hover:bg-cyan-50 transition-all flex flex-col items-center gap-2 group">
                                <Smartphone size={32} />
                                <span className="font-bold text-sm">eWallet</span>
                            </button>
                             <button onClick={() => handleSelectMethod('QR')} className="p-4 rounded-xl border-2 border-slate-100 hover:border-cyan-400 hover:bg-cyan-50 transition-all flex flex-col items-center gap-2 group">
                                <QrCode size={32} />
                                <span className="font-bold text-sm">QR Code</span>
                            </button>
                        </div>
                        <button onClick={onClose} className="mt-6 text-slate-400 hover:text-red-500 font-bold text-sm transition-colors">Cancel</button>
                    </div>
                )}

                {step === 'details' && (
                    <div className="flex-1 flex flex-col">
                        <div className="flex-1 mb-6">
                            {renderDetails()}
                        </div>
                        <button 
                            onClick={handleConfirmPayment}
                            disabled={selectedMethod === 'FPX' && !selectedBank}
                            className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95"
                        >
                            Confirm Payment
                        </button>
                    </div>
                )}

                {step === 'processing' && (
                    <div className="py-12">
                        <div className="relative mx-auto w-24 h-24 mb-6">
                             <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                             <div className="absolute inset-0 border-4 border-cyan-500 rounded-full border-t-transparent animate-spin"></div>
                        </div>
                        <p className="text-slate-500 font-medium">Processing payment...</p>
                    </div>
                )}

                {step === 'success' && (
                    <div className="py-8">
                        <div className="mx-auto w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 animate-bounce">
                            <CheckCircle size={48} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-2">Order Confirmed!</h3>
                        <p className="text-slate-500 mb-8">Your snacks will be dispensed shortly.</p>
                        <button onClick={handleFinish} className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-lg">
                            Done
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
