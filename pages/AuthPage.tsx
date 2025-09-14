import React, { useState } from 'react';
import { ProBettingIcon, WhatsAppIcon } from '../components/IconComponents.tsx';

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<void>;
}

const AuthPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const WHATSAPP_URL = "https://wa.me/553897319702?text=PEÇA%20SEU%20LOGIN%20AGORA";

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    setLoading(true);
    try {
      await onLogin(email, password);
    } catch (err: any) {
        const errorMessage = err.message === 'Invalid login credentials' 
            ? 'Credenciais de login inválidas.' 
            : 'Ocorreu um erro. Tente novamente.';
        setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4">
      <main className="z-10 flex flex-col items-center justify-center w-full max-w-sm">
        <div className="w-full bg-surface/80 backdrop-blur-xl p-6 sm:p-8 rounded-xl shadow-2xl border border-border-color">
          <div className="flex flex-col items-center justify-center mb-6 text-center">
            <ProBettingIcon className="w-20 h-20" />
            <h1 className="text-2xl font-bold text-brand-primary tracking-tight font-montserrat mt-4">
              PROBETTING BRASIL
            </h1>
          </div>

          <h2 className="text-center text-xl font-semibold tracking-tight text-text-primary mb-6">
            Acesse sua conta
          </h2>

          <form onSubmit={handleAuthAction} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-secondary">
                Email
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface border-2 border-border-color rounded-lg p-3 text-text-primary text-base focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text-secondary">
                Senha
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface border-2 border-border-color rounded-lg p-3 text-text-primary text-base focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition"
                />
              </div>
            </div>

            {error && <p className="text-xs text-center font-semibold text-error bg-error/10 p-2 rounded-md">{error}</p>}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-probetting-dark bg-brand-primary hover:opacity-90 transition-opacity duration-300 disabled:bg-surface disabled:text-text-disabled disabled:cursor-not-allowed"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </div>
          </form>

           <div className="relative my-6">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-border-color" />
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="bg-surface px-2 text-text-secondary">ou</span>
                </div>
            </div>
            
            <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex justify-center items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-700 transition-colors"
                >
                <WhatsAppIcon className="w-5 h-5" />
                Pedir Login via WhatsApp
            </a>

        </div>
      </main>
    </div>
  );
};

export default AuthPage;