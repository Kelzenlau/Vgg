
import React, { useState, useEffect, useContext, useRef } from 'react';
import { ChevronRight, MapPin, Calendar, Shield, Ticket, Gamepad2, Loader, ShoppingCart, Plus, Star, Target, Eye, Trash2, ArrowRight, Minus, Trophy } from 'lucide-react';
import { getDoc, doc, collection, onSnapshot, query, addDoc, updateDoc } from 'firebase/firestore';
import { db, appId } from '../services/firebase';
import { JidoBudiLogo } from './Layout';
import { LanguageContext } from '../LanguageContext';
import { DEFAULT_HOME_CONFIG, DEFAULT_ADS_CONFIG, INITIAL_PRODUCTS } from '../constants';
import { UserProfile } from '../types';
import { useCart } from '../CartContext';

export const Hero = ({ onPlay }: { onPlay: () => void }) => {
  const { t } = useContext(LanguageContext);
  const [config, setConfig] = useState<any>(DEFAULT_HOME_CONFIG);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  useEffect(() => { 
      const fetchConfig = async () => {
        try {
            const s = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'home'));
            if(s.exists()) {
                const data = s.data();
                setConfig({ ...DEFAULT_HOME_CONFIG, ...data });
            }
        } catch(e) {}
      };
      fetchConfig();
  }, []);

  const activeMediaUrl = config.mediaUrl || config.heroImage || DEFAULT_HOME_CONFIG.mediaUrl;
  
  useEffect(() => {
      if (videoRef.current && config.mediaType === 'video') {
          videoRef.current.play().catch(e => console.log("Autoplay blocked:", e));
      }
  }, [activeMediaUrl, config.mediaType]);

  return (
    <section className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden pt-32 pb-24">
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
            <div className="w-full lg:w-1/2 text-center lg:text-left">
                <span className="inline-block text-yellow-400 font-black tracking-[0.3em] text-xs uppercase mb-4 px-4 py-2 bg-yellow-400/10 rounded-full border border-yellow-400/20 animate-pulse">Jido Budi Gaming Hub</span>
                <h1 className="text-5xl md:text-8xl font-black leading-[1.1] mb-8 bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-100 to-slate-500 drop-shadow-2xl">
                    {config.title}
                </h1>
                <p className="text-slate-300 text-lg md:text-xl mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium drop-shadow-md">
                    {config.subtitle}
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6">
                    <button onClick={onPlay} className="px-10 py-5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black rounded-3xl shadow-[0_0_40px_rgba(6,182,212,0.5)] hover:shadow-[0_0_60px_rgba(6,182,212,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 uppercase tracking-widest text-sm flex items-center group">
                        {t('play_now')} 
                        <ChevronRight className="ml-3 w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                    </button>
                    <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest px-4 py-2 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
                        1.2k Players Online
                    </div>
                </div>
            </div>

            <div className="w-full lg:w-1/2 flex justify-center relative perspective-1000">
                <div className="relative w-72 h-[500px] md:w-80 md:h-[550px] bg-gradient-to-b from-slate-200 to-slate-400 rounded-[3.5rem] p-5 shadow-[0_40px_80px_rgba(0,0,0,0.6)] border-r-8 border-b-8 border-slate-600 transform rotate-y-12 rotate-x-2 hover:rotate-y-0 transition-transform duration-1000 group">
                    <div className="w-full h-3/5 bg-black rounded-[2rem] border-4 border-slate-500/30 shadow-inner overflow-hidden relative">
                        {config.mediaType === 'video' ? (
                            <video 
                                ref={videoRef}
                                src={activeMediaUrl} 
                                autoPlay 
                                loop 
                                muted 
                                playsInline 
                                className="w-full h-full object-cover scale-110 opacity-80 group-hover:opacity-100 transition-opacity" 
                            />
                        ) : (
                            <img src={activeMediaUrl} alt="Vending Machine" className="w-full h-full object-cover opacity-80" />
                        )}
                        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none z-10"></div>
                    </div>

                    <div className="w-full h-1/3 mt-6 bg-slate-800/80 backdrop-blur-md rounded-3xl p-4 flex flex-col justify-between border border-white/5 shadow-2xl">
                         <div className="flex justify-between items-start">
                             <div className="bg-black/80 w-20 h-10 rounded-xl flex items-center justify-center text-cyan-400 font-mono text-sm border border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.2)]">RM 2.50</div>
                             <div className="grid grid-cols-3 gap-2">
                                 {[1,2,3,4,5,6,7,8,9].map(n => <div key={n} className="w-2 h-2 bg-slate-900 rounded-full shadow-inner border border-white/5"></div>)}
                             </div>
                         </div>
                         <div className="w-full h-14 bg-gradient-to-b from-slate-900 to-black rounded-2xl border-t-2 border-slate-700 shadow-inner flex items-center justify-center">
                             <div className="w-24 h-1 bg-cyan-400/20 rounded-full animate-pulse"></div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
  );
};

export const AdsSection = () => {
    const [config, setConfig] = useState<any>(DEFAULT_ADS_CONFIG);
    useEffect(() => {
        const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'ads'), (d) => {
            if (d.exists()) setConfig(d.data());
        });
        return () => unsub();
    }, []);

    if (!config.active || !config.url) return null;

    const Content = () => {
        if (config.type === 'video') {
            return (
                <video 
                    src={config.url} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover"
                />
            );
        }
        return <img src={config.url} alt="Advertisement" className="w-full h-full object-cover" />;
    };

    return (
        <section className="py-12 px-6 relative z-10">
            <div className="max-w-6xl mx-auto">
                <div className="relative group p-4 bg-white/5 backdrop-blur-2xl rounded-[3rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all hover:scale-[1.01]">
                    <div className="relative aspect-[21/9] md:aspect-[3/1] rounded-[2rem] overflow-hidden">
                        {config.link ? (
                            <a href={config.link} target="_blank" rel="noreferrer" className="block w-full h-full">
                                <Content />
                            </a>
                        ) : <Content />}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export const ProductShowcase = () => {
  const { t } = useContext(LanguageContext);
  const { addToCart } = useCart();
  const [products, setProducts] = useState<any[]>(INITIAL_PRODUCTS);
  const [flyingSnack, setFlyingSnack] = useState<{ x: number, y: number, img: string } | null>(null);
  
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'products'), (snap) => {
        if (!snap.empty) {
            const dbProducts = snap.docs.map(d => ({id: d.id, ...d.data()}));
            const combined = [...INITIAL_PRODUCTS];
            dbProducts.forEach(dbP => {
                if (!combined.find(p => p.name.toLowerCase() === dbP.name.toLowerCase())) {
                    combined.push(dbP);
                }
            });
            setProducts(combined);
        } else {
            setProducts(INITIAL_PRODUCTS);
        }
    });
    return () => unsub();
  }, []);

  const handleAddToCart = (product: any, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setFlyingSnack({ x: rect.left, y: rect.top, img: product.image });
    addToCart(product);
    setTimeout(() => setFlyingSnack(null), 800);
  };

  return (
    <section className="py-24 px-6 relative z-10">
      <style>{`
          @keyframes quantum-fly {
              0% { transform: translate(0, 0) scale(1) rotate(0); opacity: 1; }
              100% { transform: translate(calc(90vw - var(--x)), calc(-var(--y) + 40px)) scale(0.1) rotate(360deg); opacity: 0; }
          }
          .flying-snack {
              position: fixed;
              width: 90px;
              height: 90px;
              z-index: 9999;
              pointer-events: none;
              animation: quantum-fly 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          }
      `}</style>

      {flyingSnack && (
          <img 
            src={flyingSnack.img} 
            alt="Flying Snack"
            className="flying-snack rounded-full shadow-[0_0_40px_rgba(255,255,255,0.4)] bg-white/20 backdrop-blur-md p-3 border border-white/40"
            style={{ 
                left: flyingSnack.x, 
                top: flyingSnack.y,
                '--x': `${flyingSnack.x}px`,
                '--y': `${flyingSnack.y}px`
            } as any}
          />
      )}

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
            <h2 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.4em] mb-4 flex items-center justify-center gap-4">
                <span className="w-12 h-px bg-cyan-400/30"></span> 
                {t('restocked')} 
                <span className="w-12 h-px bg-cyan-400/30"></span>
            </h2>
            <h3 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight drop-shadow-2xl uppercase">Vending Selection</h3>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed font-medium">{t('grab_snacks')}</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 max-w-6xl mx-auto">
            {products.map((product) => (
                <div key={product.id || Math.random()} className="group relative bg-white/5 backdrop-blur-3xl rounded-[3.5rem] p-8 shadow-2xl border border-white/10 hover:border-cyan-400/50 transition-all duration-700 hover:-translate-y-4 flex flex-col overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-cyan-500/10 transition-colors"></div>
                    <div className="absolute top-8 left-8 z-20 bg-white/10 backdrop-blur-md text-white px-5 py-2 rounded-2xl text-xs font-black shadow-xl border border-white/10">RM {parseFloat(product.price).toFixed(2)}</div>
                    <div className="h-56 flex items-center justify-center mb-8 relative bg-black/20 rounded-[2.5rem] overflow-hidden shadow-inner border border-white/5">
                        <img 
                            src={product.image} 
                            alt={product.name} 
                            className="w-full h-full object-contain p-6 mix-blend-lighten filter drop-shadow-[0_20px_30px_rgba(255,255,255,0.1)] group-hover:scale-110 group-hover:rotate-6 transition-all duration-700" 
                        />
                    </div>
                    <div className="text-center flex-1 flex flex-col">
                        <h4 className="text-2xl font-black text-white mb-6 uppercase tracking-tight leading-none">{product.name}</h4>
                        <div className="flex-1"></div>
                        <button 
                            onClick={(e) => handleAddToCart(product, e)}
                            className="w-full py-5 bg-white/5 text-white font-black rounded-[1.8rem] border border-white/10 hover:bg-cyan-500 hover:text-white hover:border-cyan-500 hover:shadow-[0_0_30px_rgba(34,211,238,0.3)] transition-all duration-500 flex items-center justify-center gap-3 active:scale-95 text-[10px] uppercase tracking-[0.2em]"
                        >
                            <ShoppingCart size={18} />
                            <span>Select Item</span>
                        </button>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export const CartSummary = ({ onCheckout }: { onCheckout: () => void }) => {
    const { items, removeFromCart, addToCart, total } = useCart();
    if (items.length === 0) return <div className="py-40 text-center"><h2 className="text-4xl font-black text-white uppercase tracking-tight">Your Tray is Empty</h2></div>;
    return (
        <section className="py-24 px-6 min-h-screen relative z-10">
            <div className="max-w-4xl mx-auto">
                <div className="mb-16">
                    <h2 className="text-5xl font-black text-white tracking-tighter uppercase mb-4">Products Needed</h2>
                </div>
                <div className="bg-white/5 backdrop-blur-3xl rounded-[3rem] shadow-2xl border border-white/10 overflow-hidden mb-10">
                    <div className="p-10 space-y-8">
                        {items.map((item) => (
                            <div key={item.cartId} className="flex flex-col sm:flex-row items-center gap-8 p-6 rounded-[2.5rem] bg-white/5 border border-white/5 hover:bg-white/10 transition-all group">
                                <div className="w-28 h-28 bg-black/40 rounded-3xl p-3 flex items-center justify-center shadow-inner border border-white/5">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-contain filter drop-shadow-lg" />
                                </div>
                                <div className="flex-1 text-center sm:text-left">
                                    <h4 className="text-2xl font-black text-white uppercase tracking-tight mb-2">{item.name}</h4>
                                    <p className="text-cyan-400 font-black text-lg">RM {parseFloat(item.price).toFixed(2)}</p>
                                </div>
                                <div className="flex items-center gap-6 bg-black/30 p-2.5 rounded-2xl border border-white/5">
                                    <button onClick={() => removeFromCart(item.cartId)} className="p-3 bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-xl transition-all">
                                        {item.quantity > 1 ? <Minus size={18} /> : <Trash2 size={18} />}
                                    </button>
                                    <span className="w-8 text-center font-black text-white text-xl">{item.quantity}</span>
                                    <button onClick={() => addToCart(item)} className="p-3 bg-white/5 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-400 rounded-xl transition-all">
                                        <Plus size={18} />
                                    </button>
                                </div>
                                <div className="text-right w-32 hidden lg:block">
                                    <p className="text-xl font-black text-white">RM {(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-10 bg-slate-900/60 backdrop-blur-md flex flex-col sm:flex-row justify-between items-center gap-10 border-t border-white/10">
                        <div>
                            <p className="text-cyan-400 font-black uppercase tracking-[0.3em] text-[10px] mb-2">Grand Total Amount</p>
                            <h3 className="text-6xl font-black text-white tracking-tighter">RM {total.toFixed(2)}</h3>
                        </div>
                        <button 
                            onClick={onCheckout}
                            className="w-full sm:w-auto px-12 py-6 bg-white text-slate-900 rounded-[2rem] font-black uppercase tracking-[0.2em] text-sm shadow-[0_20px_40px_rgba(255,255,255,0.1)] hover:bg-cyan-500 hover:text-white hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-4"
                        >
                            <span>Authorize Payment</span>
                            <ArrowRight size={22} />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export const AboutUs = () => {
    const { t } = useContext(LanguageContext);
    const team = [
        { name: "Livis", role: "CEO", photo: "https://drive.google.com/thumbnail?id=1YYJZ-6xeXMsABwG9fAtsBF0XJsfuRg&sz=w1000" },
        { name: "Yuan Kang", role: "CFO", photo: "https://drive.google.com/thumbnail?id=1f2rSdb-9TLysV6aAbuDsNzCiUMtRzbBj&sz=w1000" },
        { name: "Aiman", role: "COO", photo: "https://drive.google.com/thumbnail?id=1Udkhw2XWiTnmP36IPbOrWEEF4EyBsgSD&sz=w1000" },
        { name: "Premi", role: "CMO", photo: "https://drive.google.com/thumbnail?id=1Ryt57nOk3FmQJi6A1qln9gc5u0-5tu-P&sz=w1000" },
        { name: "Yi Han", role: "CPO", photo: "https://drive.google.com/thumbnail?id=1vA046bqlxrHWGIICsSxqvIzgCKmMRA-_&sz=w1000" },
    ];
    return (
        <section className="py-32 px-6 relative z-10">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-24">
                    <h3 className="text-6xl md:text-8xl font-black text-white mb-10 tracking-tighter uppercase">{t('about_title')}</h3>
                    <p className="text-slate-400 text-xl max-w-3xl mx-auto leading-relaxed font-medium">{t('about_desc')}</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
                    {team.map((m, i) => (
                        <div key={i} className="flex flex-col items-center group">
                            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white/10 shadow-2xl mb-6 grayscale group-hover:grayscale-0 transition-all duration-500">
                                <img src={m.photo} alt={m.name} className="w-full h-full object-cover" />
                            </div>
                            <h4 className="text-white font-black uppercase text-sm tracking-widest mb-1">{m.name}</h4>
                            <p className="text-cyan-400 text-[10px] font-black uppercase tracking-widest">{m.role}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export const LeaderboardPage = () => {
    const { t } = useContext(LanguageContext);
    const [leaders, setLeaders] = useState<any[]>([]);
    useEffect(() => {
        onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'leaderboard')), (s) => {
             let data = s.docs.map(d => ({ id: d.id, ...d.data() }));
             data.sort((a: any,b: any) => b.score - a.score);
             setLeaders(data.slice(0,10));
        });
    }, []);
    return (
        <section className="py-32 px-6 min-h-screen relative z-10 flex items-center justify-center">
            <div className="max-w-2xl w-full bg-white/5 backdrop-blur-3xl p-10 md:p-16 rounded-[4rem] border border-white/10 shadow-2xl text-center">
                <Trophy size={64} className="text-yellow-400 mx-auto mb-8" />
                <h2 className="text-5xl font-black text-white mb-4 uppercase tracking-tighter">{t('top_snackers')}</h2>
                <div className="space-y-4">
                    {leaders.map((p, i) => (
                        <div key={p.id} className="flex items-center justify-between p-5 bg-black/30 rounded-3xl border border-white/5">
                            <div className="flex items-center gap-5">
                                <span className="text-white font-black text-lg">{i+1}</span>
                                <img src={p.photoURL} className="w-12 h-12 rounded-2xl" />
                                <span className="text-white font-black uppercase text-sm">{p.name}</span>
                            </div>
                            <span className="text-cyan-400 font-black font-mono text-xl">{p.score}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export const ProfilePage = ({ user }: { user: UserProfile }) => {
    return (
        <section className="py-40 px-6 min-h-screen relative z-10 flex items-center justify-center">
            <div className="max-w-xl w-full bg-white/5 backdrop-blur-3xl p-12 rounded-[4rem] border border-white/10 shadow-2xl text-center">
                <img src={user.photoURL || ''} className="w-40 h-40 rounded-[3rem] mx-auto border-4 border-white/10 shadow-2xl mb-10" />
                <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tighter">{user.displayName || 'Gamer'}</h2>
                <p className="text-slate-500 font-bold mb-12 tracking-widest text-xs uppercase">{user.email}</p>
                <div className="bg-black/30 p-8 rounded-[2.5rem] border border-white/5">
                    <p className="text-slate-600 font-bold text-xs uppercase tracking-widest italic">Inventory currently empty.</p>
                </div>
            </div>
        </section>
    );
};
