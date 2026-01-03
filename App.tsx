
import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, signInWithCustomToken } from 'firebase/auth';
import { Loader } from 'lucide-react';
import { auth } from './services/firebase';
import { UserProfile } from './types';
import { LanguageProvider } from './LanguageContext';
import { CartProvider } from './CartContext';
import { SeasonProvider } from './SeasonContext';

// Components
import { Navbar, Footer, AnnouncementBar, WhatsAppFloat, SeasonalBackground } from './components/Layout';
import { LoginPage } from './components/Auth';
import { Hero, ProductShowcase, AboutUs, LeaderboardPage, ProfilePage, AdsSection, CartSummary } from './components/Views';
import { GameSelection, Match3Game, SnackSwipeGame } from './components/Game';
import { CartDrawer, PaymentModal } from './components/Cart';

function AppContent() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentPage, setCurrentPage] = useState('home'); 
  const [activeGameMode, setActiveGameMode] = useState<string | null>(null); 
  const [authLoading, setAuthLoading] = useState(true);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  useEffect(() => {
    const initAuth = async () => { if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) { await signInWithCustomToken(auth, __initial_auth_token); } };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => { setUser(currentUser as unknown as UserProfile); setAuthLoading(false); });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => { await signOut(auth); setUser(null); };

  if (authLoading) return <div className="min-h-screen bg-[#020617] flex items-center justify-center"><Loader className="animate-spin text-cyan-400" size={48} /></div>;
  if (!user) return <LoginPage setUser={setUser} />;

  const renderPage = () => {
    switch(currentPage) {
        case 'home': return <><Hero onPlay={() => setCurrentPage('game')} /><AdsSection /></>;
        case 'products': return <ProductShowcase />;
        case 'cart-summary': return <CartSummary onCheckout={() => setIsPaymentOpen(true)} />;
        case 'game': return (<div className="relative z-10 min-h-screen flex flex-col items-center py-20">{!activeGameMode ? (<GameSelection onSelectGame={setActiveGameMode} />) : (activeGameMode === 'match3' ? <Match3Game user={user} onOpenAuth={() => {}} onBack={() => setActiveGameMode(null)} /> : <SnackSwipeGame user={user} onOpenAuth={() => {}} onBack={() => setActiveGameMode(null)} />)}</div>);
        case 'leaderboard': return <LeaderboardPage />;
        case 'about': return <AboutUs />;
        case 'profile': return <ProfilePage user={user} />;
        default: return <Hero onPlay={() => setCurrentPage('game')} />;
    }
  };

  return (
    <div className="font-sans antialiased overflow-x-hidden w-full flex flex-col min-h-screen relative text-white bg-slate-950">
      <SeasonalBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        <AnnouncementBar />
        <Navbar 
          user={user} 
          onOpenAuth={() => {}} 
          onLogout={handleLogout} 
          activePage={currentPage} 
          setActivePage={(page) => { setCurrentPage(page); setActiveGameMode(null); }} 
        />
        <main className="flex-grow">{renderPage()}</main>
        <Footer />
        <WhatsAppFloat />
        <CartDrawer onGoToSummary={() => setCurrentPage('cart-summary')} />
        {isPaymentOpen && <PaymentModal onClose={() => setIsPaymentOpen(false)} />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <CartProvider>
        <SeasonProvider>
          <AppContent />
        </SeasonProvider>
      </CartProvider>
    </LanguageProvider>
  );
}
