
import React, { useState, useEffect } from 'react';
import { supabase } from './utils/supabase';
import { Session } from '@supabase/supabase-js';
import { useBankrollContext } from './context/BankrollContext.tsx';
import { useSimpleBetsContext } from './context/SimpleBetsContext.tsx';
// FIX: Corrected the import path to be a relative module path.
import { parseCSV, ParsedCsvData } from './utils/csvParser.ts';
import AuthPage from './pages/AuthPage.tsx';
import LandingPage from './pages/LandingPage.tsx';
import DashboardPage from './pages/DashboardPage.tsx';
import SimpleBetsDashboardPage from './pages/SimpleBetsDashboardPage.tsx';
import WhatsAppButton from './components/WhatsAppButton.tsx';

export type AppMode = 'arbitrage' | 'simple';

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [view, setView] = useState<'auth' | 'landing' | 'dashboard'>('auth');
  const [appMode, setAppMode] = useState<AppMode>('arbitrage');
  
  const { setTransactions, clearTransactions } = useBankrollContext();
  const { setSimpleTransactions, clearSimpleTransactions } = useSimpleBetsContext();


  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setView(session ? 'landing' : 'auth');
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        setView('auth');
        // Clear context data on logout
        clearTransactions();
        clearSimpleTransactions();
      }
    });

    return () => subscription.unsubscribe();
  }, [clearTransactions, clearSimpleTransactions]);

  const handleLogin = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    setView('landing');
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Error logging out:', error);
    // Auth state change will handle view and data clearing
  };

  const handleDataLoadSuccess = (data: ParsedCsvData) => {
    setTransactions(data.arbitrage.map(t => ({...t, id: crypto.randomUUID(), date: new Date(t.date) })));
    setSimpleTransactions(data.simple.map(t => ({...t, id: crypto.randomUUID(), date: new Date(t.date) })));
    setView('dashboard');
  };
  
  const renderContent = () => {
    if (view === 'dashboard' && session) {
      return (
        <>
            {appMode === 'arbitrage' ? (
                <DashboardPage 
                    onLogout={handleLogout} 
                    appMode={appMode} 
                    setAppMode={setAppMode} 
                />
            ) : (
                <SimpleBetsDashboardPage
                    onLogout={handleLogout} 
                    appMode={appMode} 
                    setAppMode={setAppMode} 
                />
            )}
            <WhatsAppButton />
        </>
      );
    }
    if (view === 'landing' && session) {
      return <LandingPage onDataLoadSuccess={handleDataLoadSuccess} />;
    }
    return <AuthPage onLogin={handleLogin} />;
  };

  return <div className="App">{renderContent()}</div>;
};

export default App;