import React, { useState, useEffect } from 'react';
import Chat from './components/chat/ChatPage';
import LoginNew from './components/auth/LoginPage';

type Language = 'it' | 'en' | 'de';
type Theme = 'light' | 'dark';
type LoadingState = 'credentials' | 'microsoft_submit' | null;
type ViewState = 'main' | 'chat';

const translations = {
  it: {
    errorGeneric: 'Errore durante l\'autenticazione. Riprova.',
  },
  en: {
    errorGeneric: 'Authentication failed. Please try again.',
  },
  de: {
    errorGeneric: 'Authentifizierung fehlgeschlagen. Bitte versuchen Sie es erneut.',
  }
};

export default function App() {
  const [lang, setLang] = useState<Language>('it');
  const [theme, setTheme] = useState<Theme>('light');
  const [view, setView] = useState<ViewState>('main');

  const [isLoading, setIsLoading] = useState<LoadingState>(null);
  const [error, setError] = useState<string | null>(null);

  // Check for existing session token
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      setView('chat');
    }
  }, []);

  const t = translations[lang];


  // Listen for OAuth messages from the popup
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      // Security: only accept messages from our own origin or known Azure domains
      const trustedOrigins = [window.location.origin];
      if (!trustedOrigins.some(o => event.origin === o) &&
        !event.origin.endsWith('.run.app') &&
        !event.origin.endsWith('.azurewebsites.net')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.code) {
        try {
          // Exchange the authorization code for a session token
          const redirectUri = `${window.location.origin}/auth/callback`;
          const res = await fetch('/api/auth/microsoft/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: event.data.code, redirect_uri: redirectUri })
          });

          if (res.ok) {
            const data = await res.json();
            if (data.token) {
              console.log("SSO: Token exchange success", data.user?.email);
              localStorage.setItem('auth_token', data.token);
              if (data.user?.tenant_id) localStorage.setItem('tenant_id', data.user.tenant_id);
              if (data.user?.email) localStorage.setItem('user_id', data.user.email);
              if (data.user?.name) localStorage.setItem('user_name', data.user.name);
              if (data.user?.avatar) localStorage.setItem('user_avatar', data.user.avatar);
              if (data.user?.role) localStorage.setItem('user_role', data.user.role);
              setIsLoading(null);
              setView('chat');
            } else {
              console.error("SSO: Token exchange failed - No token in response");
              setError(t.errorGeneric);
              setIsLoading(null);
            }
          } else {
            console.error("SSO: Token exchange failed", res.status);
            setError(t.errorGeneric);
            setIsLoading(null);
          }
        } catch (err: any) {
          console.error("SSO: Critical error during token exchange", err);
          setError(t.errorGeneric);
          setIsLoading(null);
        }
        setIsLoading(null);
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        setError(event.data.error || t.errorGeneric);
        setIsLoading(null);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [t.errorGeneric]);

  // Switch to Microsoft SSO Directly
  const handleMicrosoftClick = async () => {
    setError(null);
    setIsLoading('microsoft_submit');
    try {
      const redirectUri = `${window.location.origin}/auth/callback`;
      const response = await fetch(`/api/auth/microsoft/url?redirectUri=${encodeURIComponent(redirectUri)}`);

      if (!response.ok) {
        let errMessage = 'Errore di connessione al server';
        try {
          const data = await response.json();
          errMessage = data.detail || data.error || errMessage;
        } catch { }
        throw new Error(errMessage);
      }

      const { url } = await response.json();

      const authWindow = window.open(url, 'oauth_popup', 'width=600,height=700');
      if (!authWindow) {
        throw new Error('Per favore, consenti i popup per questo sito.');
      }
    } catch (err: any) {
      setError(err.message || t.errorGeneric);
      setIsLoading(null);
    }
  };


  if (view === 'chat') {
    const userName = localStorage.getItem('user_name') || 'Meteora User';
    const userAvatar = localStorage.getItem('user_avatar') || "https://i.pravatar.cc/150?img=11";
    const userRole = (localStorage.getItem('user_role') as 'admin' | 'user') || 'user';
    return (
      <>
        <Chat
          theme={theme}
          onLogout={() => {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user_name');
            localStorage.removeItem('user_id');
            localStorage.removeItem('tenant_id');
            localStorage.removeItem('user_avatar');
            localStorage.removeItem('user_role');
            setView('main');
          }}
          user={{ name: userName, avatar: userAvatar, role: userRole }}
        />
        {/* Global Version Badge */}
        <div className="fixed bottom-3 left-0 w-full flex justify-center pointer-events-none z-50">
          <p className={`text-[10px] tracking-widest uppercase font-semibold ${theme === 'dark' ? 'text-white/40' : 'text-black/40'}`}>
            © 2026 METEORA ENTERPRISE SOLUTIONS • v0.0.16
          </p>
        </div>
      </>
    );
  }

  if (view === 'main') {
    return (
      <>
        <LoginNew
          theme={theme}
          setTheme={setTheme}
          onLoginSuccess={(token, user) => {
            localStorage.setItem('auth_token', token);
            if (user?.name) localStorage.setItem('user_name', user.name);
            if (user?.avatar) localStorage.setItem('user_avatar', user.avatar);
            if (user?.role) localStorage.setItem('user_role', user.role);
            setView('chat');
          }}
        />
        {/* Global Version Badge */}
        <div className="fixed bottom-3 left-0 w-full flex justify-center pointer-events-none z-50">
          <p className={`text-[10px] tracking-widest uppercase font-semibold ${theme === 'dark' ? 'text-white/40' : 'text-black/40'}`}>
            © 2026 METEORA ENTERPRISE SOLUTIONS • v0.0.16
          </p>
        </div>
      </>
    );
  }

  return null; // Safety fallback
}
