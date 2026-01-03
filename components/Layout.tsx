
import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Menu, X, Home, Package, Gamepad2, Trophy, Users, Shield, LogOut, Globe, MessageCircle, Megaphone, Instagram, ShoppingCart } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, appId } from '../services/firebase';
import { UserProfile, Season } from '../types';
import { DEFAULT_ANNOUNCEMENT, SEASON_DATA } from '../constants';
import { LanguageContext } from '../LanguageContext';
import { useCart } from '../CartContext';
import { useSeason } from '../SeasonContext';

export const SeasonalBackground = () => {
  const { season } = useSeason();
  const data = SEASON_DATA[season] || SEASON_DATA.normal;
  
  const particles = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      char: data.particles[Math.floor(Math.random() * data.particles.length)],
      left: Math.random() * 100,
      delay: Math.random() * 8,
      duration: 15 + Math.random() * 20,
      size: 15 + Math.random() * 25,
      opacity: 0.1 + Math.random() * 0.3
    }));
  }, [season]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-colors duration-1000" style={{ 
      background: `linear-gradient(135deg, ${data.colors[0]} 0%, ${data.colors[1]} 50%, ${data.colors[2]} 100%)` 
    }}>
      <style>{`
        @keyframes quantum-float {
          0% { transform: translateY(110vh) translateX(0) rotate(0deg); opacity: 0; }
          10% { opacity: var(--op); }
          50% { transform: translateY(50vh) translateX(30px) rotate(180deg); }
          90% { opacity: var(--op); }
          100% { transform: translateY(-10vh) translateX(-20px) rotate(360deg); opacity: 0; }
        }
        .quantum-particle {
          position: absolute;
          animation: quantum-float var(--dur) linear infinite;
          animation-delay: var(--del);
          font-size: var(--sz);
          left: var(--left);
          opacity: 0;
          --op: var(--opacity);
          filter: drop-shadow(0 0 10px rgba(255,255,255,0.2));
        }
        .quantum-orb {
          position: absolute;
          width: 50vw;
          height: 50vw;
          border-radius: 50%;
          background: radial-gradient(circle, var(--accent-glow) 0%, transparent 70%);
          filter: blur(100px);
          opacity: 0.15;
          animation: orbit-bg 40s infinite linear;
        }
        @keyframes orbit-bg {
          0% { transform: translate(-30%, -30%) rotate(0deg); }
          100% { transform: translate(-30%, -30%) rotate(360deg); }
        }
      `}</style>
      
      <div className="quantum-orb top-0 left-0" style={{ '--accent-glow': data.accent === 'cyan' ? '#22d3ee' : data.accent === 'yellow' ? '#facc15' : data.accent === 'green' ? '#4ade80' : '#f87171' } as any}></div>
      <div className="quantum-orb bottom-0 right-0" style={{ '--accent-glow': '#a855f7' } as any}></div>

      {particles.map(p => (
        <div 
          key={p.id} 
          className="quantum-particle"
          style={{ 
            '--dur': `${p.duration}s`, 
            '--del': `${p.delay}s`, 
            '--left': `${p.left}%`,
            '--sz': `${p.size}px`,
            '--opacity': p.opacity
          } as any}
        >
          {p.char}
        </div>
      ))}

      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.05)_1.5px,transparent_1.5px),linear-gradient(90deg,rgba(255,255,255,0.05)_1.5px,transparent_1.5px)] bg-[size:60px_60px]"></div>
    </div>
  );
};

export const JidoBudiLogo = ({ className }: { className?: string }) => (
  <div className={`flex flex-col items-center justify-center ${className}`}>
      <svg width="120" height="120" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-sm">
        <circle cx="60" cy="60" r="48" fill="none" stroke="#FDE047" strokeWidth="4" />
        <circle cx="60" cy="60" r="42" fill="none" stroke="#60A5FA" strokeWidth="4" />
        <circle cx="60" cy="60" r="36" fill="#000000" />
        <g transform="translate(45, 30)">
           <path d="M0 5 L5 0 L35 0 L35 48 L30 53 L0 53 Z" fill="#374151" transform="translate(-4, 2)" />
           <rect x="0" y="0" width="30" height="50" rx="3" fill="#F87171" stroke="#374151" strokeWidth="0.5" />
           <rect x="4" y="4" width="22" height="28" rx="1" fill="#111" />
           <path d="M4 4 L26 4 L4 26 Z" fill="white" opacity="0.15" />
           <path d="M10 10 L20 10 L10 20 Z" fill="white" opacity="0.1" />
           <rect x="23" y="34" width="4" height="12" rx="0.5" fill="#374151" opacity="0.4" />
           <circle cx="25" cy="36" r="0.5" fill="white" />
           <circle cx="25" cy="38" r="0.5" fill="white" />
           <circle cx="25" cy="40" r="0.5" fill="white" />
           <rect x="4" y="38" width="16" height="6" rx="1" fill="#7F1D1D" />
        </g>
      </svg>
      <div className="-mt-2"><span className="font-bold text-2xl leading-none tracking-tight" style={{ fontFamily: 'Arial Rounded MT Bold, ui-rounded, system-ui, sans-serif', color: '#60A5FA' }}>JIDO BUDI</span></div>
  </div>
);

export const AnnouncementBar = () => {
    const [config, setConfig] = useState(DEFAULT_ANNOUNCEMENT);
    useEffect(() => { 
        const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'announcement'), (d) => { if(d.exists()) setConfig(d.data() as any); }); 
        return () => unsub();
    }, []);
    if (!config.active || !config.text) return null;
    return ( <div className={`${config.color || 'bg-blue-600'} text-white px-4 py-2 text-center text-sm font-bold animate-in slide-in-from-top duration-300 relative z-[60]`}><div className="flex items-center justify-center gap-2"><Megaphone size={16} className="animate-bounce" /><span>{config.text}</span></div></div>);
};

export const WhatsAppFloat = () => (
    <a href="https://wa.me/60149877462" target="_blank" rel="noreferrer" className="fixed bottom-6 right-6 z-50 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform duration-300 border-4 border-white/20 animate-bounce-slow" title="Chat on WhatsApp">
        <MessageCircle size={28} />
    </a>
);

interface NavbarProps {
  onOpenAuth: () => void;
  user: UserProfile | null;
  onLogout: () => void;
  activePage: string;
  setActivePage: (page: string) => void;
}

export const Navbar = ({ user, onLogout, activePage, setActivePage }: NavbarProps) => {
  const { language, setLanguage, t } = useContext(LanguageContext);
  const { items, setIsCartOpen } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);

  useEffect(() => {
    if (items.length > 0) {
      setCartPulse(true);
      const timer = setTimeout(() => setCartPulse(false), 500);
      return () => clearTimeout(timer);
    }
  }, [items.length]);
  
  const NavLink = ({ page, label, icon: Icon }: { page: string; label: string; icon?: any }) => (
    <button onClick={() => {setActivePage(page); setIsOpen(false);}} className={`flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] transition-all ${activePage === page ? 'text-white border-b-2 border-cyan-400 pb-1' : 'text-slate-400 hover:text-white pb-1 border-b-2 border-transparent'}`}>
      {Icon && <Icon size={14} />}
      {label}
    </button>
  );

  return (
    <nav className="fixed top-0 w-full z-50 px-6 h-16 bg-black/40 backdrop-blur-xl border-b border-white/10 flex items-center">
      <div className="max-w-7xl mx-auto w-full flex justify-between items-center h-full">
        <div className="flex items-center -ml-4 h-full">
            <button onClick={() => setActivePage('home')} className="p-1 hover:bg-white/10 transition-colors rounded-2xl flex items-center h-full">
                <JidoBudiLogo className="transform scale-[0.4] origin-left" />
            </button>
        </div>
        
        {user && (
            <div className="hidden md:flex items-center space-x-8">
                <NavLink page="home" label={t('nav_home')} icon={Home} />
                <NavLink page="products" label={t('nav_products')} icon={Package} />
                <NavLink page="game" label={t('nav_game')} icon={Gamepad2} />
                <NavLink page="leaderboard" label={t('nav_leaderboard')} icon={Trophy} />
                <NavLink page="about" label={t('nav_about')} icon={Users} />
            </div>
        )}

        <div className="flex items-center space-x-4">
            <button 
                id="navbar-cart-btn"
                onClick={() => setIsCartOpen(true)} 
                className={`relative p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-all ${cartPulse ? 'scale-125 text-cyan-400 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'scale-100'}`}
            >
                <ShoppingCart size={20} />
                {items.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center animate-bounce shadow-lg">
                        {items.length}
                    </span>
                )}
            </button>

            <div className="hidden md:block relative">
                <button onClick={() => setLangMenuOpen(!langMenuOpen)} className="p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-white/10 flex items-center gap-2">
                    <Globe size={18} />
                    <span className="text-xs font-black uppercase tracking-widest">{language}</span>
                </button>
                {langMenuOpen && (
                    <div className="absolute top-full right-0 mt-3 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden py-1 w-36 z-[100] animate-in zoom-in duration-200">
                        {['en', 'ms', 'zh'].map(lang => (
                            <button 
                                key={lang} 
                                onClick={() => {setLanguage(lang); setLangMenuOpen(false)}} 
                                className={`w-full text-left px-5 py-3 text-xs font-bold uppercase tracking-wider hover:bg-white/5 transition-colors ${language === lang ? 'text-cyan-400 bg-white/5' : 'text-slate-300'}`}
                            >
                                {lang === 'en' ? 'English' : lang === 'ms' ? 'Malay' : 'Chinese'}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {user && (
                <div className="hidden md:flex items-center">
                    <div className="flex items-center gap-3 bg-white/10 px-4 py-1.5 rounded-full border border-white/10 cursor-pointer hover:bg-white/20 transition-all hover:scale-105" onClick={() => setActivePage('profile')}>
                        <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="User" className="w-8 h-8 rounded-full bg-slate-700 shadow-inner" />
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">{t('hello')}</span>
                            <span className="text-xs text-white font-black leading-none">{user.displayName || 'Gamer'}</span>
                        </div>
                    </div>
                    <button onClick={onLogout} className="p-2.5 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-xl border border-red-500/20 transition-all ml-2" title={t('nav_logout')}>
                        <LogOut size={18} />
                    </button>
                </div>
            )}
            <button className="md:hidden text-white bg-white/10 p-2 rounded-xl" onClick={() => setIsOpen(!isOpen)}>{isOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>

       {isOpen && (
           <div className="absolute top-full left-0 w-full bg-slate-950/95 backdrop-blur-2xl border-b border-white/10 p-6 md:hidden flex flex-col space-y-6 shadow-2xl z-40 animate-in slide-in-from-top duration-300">
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setActivePage('home')} className="flex flex-col items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 text-white"><Home size={24}/><span className="text-[10px] font-black uppercase tracking-widest">Home</span></button>
                    <button onClick={() => setActivePage('products')} className="flex flex-col items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 text-white"><Package size={24}/><span className="text-[10px] font-black uppercase tracking-widest">Products</span></button>
                    <button onClick={() => setActivePage('game')} className="flex flex-col items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 text-white"><Gamepad2 size={24}/><span className="text-[10px] font-black uppercase tracking-widest">Game</span></button>
                    <button onClick={() => setActivePage('leaderboard')} className="flex flex-col items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 text-white"><Trophy size={24}/><span className="text-[10px] font-black uppercase tracking-widest">Leaderboard</span></button>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="flex gap-4">
                        {['en', 'ms', 'zh'].map(l => (
                            <button key={l} onClick={() => setLanguage(l)} className={`text-xs font-black uppercase tracking-widest ${language === l ? 'text-cyan-400' : 'text-slate-500'}`}>{l}</button>
                        ))}
                    </div>
                    {user && <button onClick={onLogout} className="text-red-400 font-black text-xs uppercase tracking-widest flex items-center gap-2"><LogOut size={16}/> Logout</button>}
                </div>
           </div>
       )}
    </nav>
  );
};

export const Footer = () => {
    const { t } = useContext(LanguageContext);
    return (
        <footer className="bg-black/40 backdrop-blur-md text-white py-12 px-6 border-t border-white/10 relative z-10">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
                <div className="mb-6 md:mb-0 flex flex-col items-start">
                    <div className="bg-white rounded-2xl p-2 mb-3 shadow-lg">
                        <JidoBudiLogo className="transform scale-75 origin-left" />
                    </div>
                    <p className="text-slate-400 text-xs font-medium max-w-xs">{t('mobile_friendly')}</p>
                </div>
                <div className="flex flex-col items-center md:items-end gap-4">
                    <div className="flex gap-6">
                        <a href="#" className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all"><Instagram size={20} /></a>
                        <a href="#" className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all"><MessageCircle size={20} /></a>
                    </div>
                    <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">© 2025 JIDO BUDI ENTERTAINMENT</p>
                </div>
            </div>
        </footer>
    );
};
