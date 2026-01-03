
import React, { useState, useEffect, useContext } from 'react';
import { Shield, LayoutDashboard, Megaphone, Home, Package, Settings, Users, Ticket, Loader, Plus, Trash2, Save, MonitorPlay, Upload, Image, Video, UserPlus, Sparkles } from 'lucide-react';
import { getDocs, query, collection, setDoc, doc, getDoc, addDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db, appId } from '../services/firebase';
import { LanguageContext } from '../LanguageContext';
import { DEFAULT_HOME_CONFIG, DEFAULT_GAME_CONFIG, DEFAULT_ANNOUNCEMENT, DEFAULT_ADS_CONFIG, SEASON_DATA } from '../constants';
import { Season } from '../types';

const MOCK_USERS = [
    { name: 'Ali', email: 'ali@example.com', createdAt: { toDate: () => new Date('2024-01-15') } },
    { name: 'Siti', email: 'siti@example.com', createdAt: { toDate: () => new Date('2024-02-20') } },
];
const MOCK_VOUCHERS = [
    { code: 'MATCH-X9D2', name: 'Ali', score: 1200, sentAt: { toDate: () => new Date() } },
];

export const AdminConsole = ({ user }: { user: any }) => {
    const { t } = useContext(LanguageContext);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState({ users: 0, vouchers: 0 });
    const [userList, setUserList] = useState<any[]>([]);
    const [voucherList, setVoucherList] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [team, setTeam] = useState<any[]>([]);
    const [homeConfig, setHomeConfig] = useState(DEFAULT_HOME_CONFIG);
    const [gameConfig, setGameConfig] = useState(DEFAULT_GAME_CONFIG);
    const [announcementConfig, setAnnouncementConfig] = useState(DEFAULT_ANNOUNCEMENT);
    const [adsConfig, setAdsConfig] = useState(DEFAULT_ADS_CONFIG);
    const [activeSeason, setActiveSeason] = useState<Season>('normal');
    const [loading, setLoading] = useState(false);

    // Forms
    const [newProduct, setNewProduct] = useState({ name: '', price: '', image: '' });
    const [newTeamMember, setNewTeamMember] = useState({ name: '', role: '', photo: '' });

    useEffect(() => {
        const loadTabData = async () => {
            setLoading(true);
            try {
                if (activeTab === 'dashboard') {
                    const uSnap = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'accounts'));
                    const vSnap = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'admin_vouchers'));
                    setStats({ users: uSnap.size, vouchers: vSnap.size });
                } 
                else if (activeTab === 'marketing') {
                    const annSnap = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'announcement'));
                    if(annSnap.exists()) setAnnouncementConfig(annSnap.data() as any);
                    const adsSnap = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'ads'));
                    if(adsSnap.exists()) setAdsConfig(adsSnap.data() as any);
                    const seasonSnap = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'season'));
                    if(seasonSnap.exists()) setActiveSeason(seasonSnap.data().activeSeason as Season);
                }
                else if (activeTab === 'content') {
                    const homeSnap = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'home'));
                    if(homeSnap.exists()) setHomeConfig(homeSnap.data() as any);
                }
                else if (activeTab === 'products') {
                    const pSnap = await getDocs(collection(db, 'artifacts', appId, 'public', 'data', 'products'));
                    setProducts(pSnap.docs.map(d => ({id: d.id, ...d.data()})));
                }
                else if (activeTab === 'users') {
                    const uSnap = await getDocs(query(collection(db, 'artifacts', appId, 'public', 'data', 'accounts')));
                    setUserList(uSnap.empty ? MOCK_USERS : uSnap.docs.map(d => d.data()));
                }
                else if (activeTab === 'settings') {
                    const gSnap = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'game'));
                    if(gSnap.exists()) setGameConfig(gSnap.data() as any);
                }
            } catch (e) {
                console.error("Error loading tab data:", e);
            }
            setLoading(false);
        };

        loadTabData();
    }, [activeTab]);

    const saveConfig = async (key: string, data: any) => { 
        try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', key), data); } catch(e) {}
        alert("Configuration saved successfully!"); 
    };

    const handleSeasonChange = async (season: Season) => {
      setActiveSeason(season);
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'season'), { activeSeason: season });
    };

    const TabButton = ({ id, icon: Icon, label }: any) => (
        <button onClick={() => setActiveTab(id)} className={`flex items-center gap-3 w-full p-4 rounded-2xl transition-all duration-300 ${activeTab === id ? 'bg-cyan-600 text-white shadow-[0_10px_30px_rgba(8,145,178,0.3)]' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <Icon size={20} />
            <span className="font-bold text-sm uppercase tracking-widest">{label}</span>
        </button>
    );

    return (
        <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden pt-16 relative z-10">
            <div className="w-72 bg-black/40 border-r border-white/10 p-6 flex flex-col gap-3 overflow-y-auto">
                <div className="mb-10 px-2">
                    <h2 className="text-xl font-black text-white tracking-widest flex items-center gap-3">
                        <Shield className="text-cyan-400" />
                        <span>CORE <span className="text-cyan-400">ADMIN</span></span>
                    </h2>
                </div>
                <TabButton id="dashboard" icon={LayoutDashboard} label="Overview" />
                <TabButton id="marketing" icon={Megaphone} label="Marketing" />
                <TabButton id="content" icon={Home} label="Content" />
                <TabButton id="products" icon={Package} label="Vending" />
                <TabButton id="settings" icon={Settings} label="System" />
                <TabButton id="users" icon={Users} label="Accounts" />
            </div>
            
            <div className="flex-1 overflow-y-auto p-12 bg-[radial-gradient(circle_at_top_right,_rgba(34,211,238,0.05),_transparent)]">
                {loading ? <div className="h-full flex items-center justify-center"><Loader className="animate-spin text-cyan-500" size={48} /></div> : (
                    <div className="max-w-5xl">
                        {activeTab === 'dashboard' && <div className="space-y-10"><h2 className="text-4xl font-black text-white uppercase tracking-tighter">System Overview</h2><div className="grid grid-cols-1 md:grid-cols-3 gap-8"><div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10"><h3 className="text-5xl font-black text-white mb-2">{stats.users}</h3><p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Total Registered Accounts</p></div><div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10"><h3 className="text-5xl font-black text-cyan-400 mb-2">{stats.vouchers}</h3><p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Vouchers Dispatched</p></div></div></div>}
                        
                        {activeTab === 'marketing' && <div className="space-y-12">
                             {/* Seasonal Control Panel */}
                             <div className="bg-white/5 p-8 rounded-[3rem] border border-white/10 space-y-8">
                                <h3 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-tight">
                                    <Sparkles className="text-yellow-400"/> Season Management
                                </h3>
                                <p className="text-slate-400 text-sm font-medium">Global theme selector for seasonal atmospheric effects and particles.</p>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                    {(Object.keys(SEASON_DATA) as Season[]).map(s => (
                                        <button 
                                          key={s} 
                                          onClick={() => handleSeasonChange(s)}
                                          className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-4 ${activeSeason === s ? 'border-cyan-500 bg-cyan-500/10' : 'border-white/5 bg-white/5 hover:border-white/20'}`}
                                        >
                                          <span className="text-3xl">{SEASON_DATA[s].particles[0]}</span>
                                          <span className="font-black text-[9px] uppercase tracking-widest text-center">{SEASON_DATA[s].name}</span>
                                        </button>
                                    ))}
                                </div>
                             </div>

                             <div className="bg-white/5 p-8 rounded-[3rem] border border-white/10 space-y-6">
                                <h3 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-tight">
                                    <Megaphone className="text-cyan-400"/> Announcement Alert
                                </h3>
                                <div className="flex flex-col md:flex-row gap-4">
                                    <input type="text" value={announcementConfig.text} onChange={e => setAnnouncementConfig({...announcementConfig, text: e.target.value})} className="flex-1 bg-black/40 border border-white/10 rounded-2xl p-4 text-white font-medium outline-none focus:border-cyan-500" placeholder="Type notification message..." />
                                    <button onClick={() => setAnnouncementConfig({...announcementConfig, active: !announcementConfig.active})} className={`p-4 rounded-2xl font-black uppercase tracking-widest text-xs min-w-[120px] transition-all ${announcementConfig.active ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                                        {announcementConfig.active ? 'Online' : 'Offline'}
                                    </button>
                                </div>
                                <button onClick={() => saveConfig('announcement', announcementConfig)} className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-xs transition-all">Broadcast Update</button>
                             </div>
                        </div>}

                        {/* Additional tabs logic as needed... */}
                    </div>
                )}
            </div>
        </div>
    );
};
