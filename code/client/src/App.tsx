import { useState, useEffect, useRef } from 'react';

// Configuration - Update these for Supabase integration
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const USE_SUPABASE = !!SUPABASE_URL && !!SUPABASE_ANON_KEY;

interface User {
  id: string;
  email: string;
  user_metadata?: { full_name?: string };
}

interface Deployment {
  id: string;
  siteName: string;
  siteUrl: string;
  prompt: string;
  pageCount: number;
  pages: string[];
  status: 'pending' | 'generating' | 'deploying' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  error?: string;
}

interface ApiHealth {
  integrations: { gemini: boolean; netlify: boolean };
}

declare global {
  interface Window {
    netlifyIdentity: {
      init: () => void;
      open: (tab?: string) => void;
      close: () => void;
      on: (event: string, callback: (user?: User) => void) => void;
      currentUser: () => User | null;
      logout: () => void;
    };
  }
}

const isNetlifyHosted = window.location.hostname.includes('netlify');

// API helper functions
async function apiCall(endpoint: string, options: RequestInit = {}) {
  if (USE_SUPABASE) {
    const url = `${SUPABASE_URL}/functions/v1/deploy${endpoint}`;
    const headers = {
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };
    return fetch(url, { ...options, headers });
  } else {
    const apiUrl = endpoint === '' ? '/api/deployments' : 
                   endpoint === '/health' ? 'http://localhost:5000/api/health' :
                   endpoint === '/status/' ? 'http://localhost:5000/api/deploy/' + endpoint.replace('/status/', '') + '/status' :
                   'http://localhost:5000/api/deploy';
    return fetch(apiUrl, options);
  }
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [siteName, setSiteName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [pageCount, setPageCount] = useState<number>(1);
  const [customPageCount, setCustomPageCount] = useState('');
  const [isDeploying, setIsDeploying] = useState(false);
  const [currentDeployment, setCurrentDeployment] = useState<Deployment | null>(null);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [error, setError] = useState('');
  const [apiStatus, setApiStatus] = useState<ApiHealth | null>(null);
  const [identityLoaded, setIdentityLoaded] = useState(false);
  const pollingRef = useRef<number | null>(null);

  const mockUser: User = { id: 'demo-user-123', email: 'demo@example.com', user_metadata: { full_name: 'Demo User' } };

  useEffect(() => {
    // Check API health
    apiCall('/health').then(r => r.json()).then(setApiStatus).catch(() => null);
    fetchDeployments();
  }, []);

  useEffect(() => {
    if (isNetlifyHosted) {
      const script = document.createElement('script');
      script.src = 'https://identity.netlify.com/v1/netlify-identity-widget.js';
      script.async = true;
      document.body.appendChild(script);
      script.onload = () => {
        window.netlifyIdentity.init();
        const currentUser = window.netlifyIdentity.currentUser();
        if (currentUser) setUser(currentUser);
        setIdentityLoaded(true);
        window.netlifyIdentity.on('login', (user) => { setUser(user || null); window.netlifyIdentity.close(); });
        window.netlifyIdentity.on('logout', () => setUser(null));
      };
      return () => { if (document.body.contains(script)) document.body.removeChild(script); };
    } else {
      setIdentityLoaded(true);
    }
  }, []);

  useEffect(() => {
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, []);

  const fetchDeployments = async () => {
    try {
      const res = await apiCall('');
      if (res.ok) {
        const data = await res.json();
        // Transform Supabase snake_case to camelCase
        const transformed = (Array.isArray(data) ? data : []).map((d: Record<string, unknown>) => ({
          id: d.id,
          siteName: d.site_name || d.siteName,
          siteUrl: d.site_url || d.siteUrl || '',
          prompt: d.prompt,
          pageCount: d.page_count || d.pageCount || 1,
          pages: d.pages || [],
          status: d.status,
          createdAt: d.created_at || d.createdAt,
          completedAt: d.completed_at || d.completedAt,
          error: d.error_message || d.error
        })).reverse();
        setDeployments(transformed);
      }
    } catch (err) { console.error('Failed to fetch'); }
  };

  const pollDeploymentStatus = (deploymentId: string) => {
    pollingRef.current = window.setInterval(async () => {
      try {
        const endpoint = USE_SUPABASE ? `/status/${deploymentId}` : `/deploy/${deploymentId}/status`;
        const res = await (USE_SUPABASE ? apiCall(endpoint) : fetch(`/api${endpoint}`));
        if (res.ok) {
          const data = await res.json();
          setCurrentDeployment(prev => prev ? { 
            ...prev, 
            status: data.status,
            siteUrl: data.siteUrl || data.site_url || '',
            pageCount: data.pageCount || data.page_count || prev.pageCount,
            pages: data.pages || prev.pages,
            completedAt: data.completedAt || data.completed_at,
            error: data.error || data.error_message
          } : null);
          if (data.status === 'completed' || data.status === 'failed') {
            if (pollingRef.current) clearInterval(pollingRef.current);
            setIsDeploying(false);
            fetchDeployments();
            if (data.status === 'failed' && (data.error || data.error_message)) {
              setError(`Deployment failed: ${data.error || data.error_message}`);
            }
          }
        }
      } catch (err) { console.error('Poll failed'); }
    }, 1500);
  };

  const getEffectivePageCount = () => {
    if (pageCount === -1) return parseInt(customPageCount) || 1;
    return pageCount;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const effectivePageCount = getEffectivePageCount();
    if (!siteName.trim() || !prompt.trim()) {
      setError('Please fill in all fields');
      return;
    }
    if (effectivePageCount < 1 || effectivePageCount > 10) {
      setError('Page count must be between 1 and 10');
      return;
    }

    setIsDeploying(true);
    setCurrentDeployment({
      id: '', siteName, siteUrl: '', prompt,
      pageCount: effectivePageCount, pages: [],
      status: 'pending', createdAt: new Date().toISOString()
    });

    try {
      const activeUser = user || mockUser;
      const endpoint = USE_SUPABASE ? '' : '/deploy';
      const res = await (USE_SUPABASE ? apiCall(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          siteName, prompt,
          pageCount: effectivePageCount,
          userId: activeUser.id,
          userEmail: activeUser.email
        })
      }) : fetch(`/api${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName, prompt,
          pageCount: effectivePageCount,
          userId: activeUser.id,
          userEmail: activeUser.email
        })
      }));

      if (!res.ok) throw new Error((await res.json()).error || 'Deployment failed');

      const data = await res.json();
      setCurrentDeployment(prev => prev ? { ...prev, id: data.deploymentId, pageCount: data.pageCount } : null);
      pollDeploymentStatus(data.deploymentId);
      setSiteName('');
      setPrompt('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start deployment');
      setIsDeploying(false);
      setCurrentDeployment(null);
    }
  };

  const handleLogin = () => {
    if (isNetlifyHosted && window.netlifyIdentity) window.netlifyIdentity.open('login');
    else setUser(mockUser);
  };

  const handleLogout = () => {
    if (isNetlifyHosted && window.netlifyIdentity) window.netlifyIdentity.logout();
    setUser(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'generating': return 'bg-blue-100 text-blue-800';
      case 'deploying': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Starting...';
      case 'generating': return 'Generating pages...';
      case 'deploying': return 'Deploying to Netlify...';
      case 'completed': return 'Deployed';
      case 'failed': return 'Failed';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
      <header className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">AI</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">AI Microtech Link</h1>
              <p className="text-xs text-white/60">Strategy-Aware Website Generation {USE_SUPABASE ? '(Supabase)' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {apiStatus && (
              <div className="hidden sm:flex items-center gap-2 text-xs">
                <span className={`px-2 py-1 rounded-full ${apiStatus.integrations.gemini ? 'bg-green-500/20 text-green-200' : 'bg-yellow-500/20 text-yellow-200'}`}>
                  Gemini {apiStatus.integrations.gemini ? 'ON' : 'Demo'}
                </span>
                <span className={`px-2 py-1 rounded-full ${apiStatus.integrations.netlify ? 'bg-green-500/20 text-green-200' : 'bg-yellow-500/20 text-yellow-200'}`}>
                  Netlify {apiStatus.integrations.netlify ? 'ON' : 'Demo'}
                </span>
              </div>
            )}
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-white/80 text-sm hidden sm:inline">{user.email}</span>
                <button onClick={handleLogout} className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg text-sm transition">
                  Logout
                </button>
              </div>
            ) : (
              <button onClick={handleLogin} disabled={!identityLoaded} className="px-4 py-2 bg-white text-indigo-600 font-medium rounded-lg text-sm hover:bg-white/90 transition disabled:opacity-50">
                {isNetlifyHosted ? 'Login' : 'Demo Login'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Strategy-Aware Websites</h2>
            <p className="text-gray-500 mb-6">AI-powered multi-page websites that understand your business goals</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
                <input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder="my-awesome-site"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  disabled={isDeploying}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Pages</label>
                <div className="grid grid-cols-5 gap-2 mb-2">
                  {[1, 3, 5, 7].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => { setPageCount(num); setCustomPageCount(''); }}
                      disabled={isDeploying}
                      className={`py-2 px-3 rounded-lg border text-sm font-medium transition ${
                        pageCount === num
                          ? 'bg-indigo-500 text-white border-indigo-500'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300'
                      } disabled:opacity-50`}
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPageCount(-1)}
                    disabled={isDeploying}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium transition ${
                      pageCount === -1
                        ? 'bg-indigo-500 text-white border-indigo-500'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300'
                    } disabled:opacity-50`}
                  >
                    Custom
                  </button>
                </div>
                {pageCount === -1 && (
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={customPageCount}
                    onChange={(e) => setCustomPageCount(e.target.value)}
                    placeholder="Enter 1-10"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                    disabled={isDeploying}
                  />
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {pageCount === 1 && 'Single page: Home'}
                  {pageCount === 3 && 'Pages: Home, About, Contact'}
                  {pageCount === 5 && 'Pages: Home, About, Services, Portfolio, Contact'}
                  {pageCount === 7 && 'Pages: Home, About, Services, Portfolio, Team, Blog, Contact'}
                  {pageCount === -1 && 'Enter custom number (max 10)'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">AI Prompt</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A modern tech startup website with blue color scheme, featuring cloud services..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition resize-none"
                  disabled={isDeploying}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>
              )}

              <button
                type="submit"
                disabled={isDeploying}
                className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-lg hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {isDeploying ? (
                  <><div className="spinner" />Processing...</>
                ) : (
                  `Generate ${getEffectivePageCount()} Page${getEffectivePageCount() > 1 ? 's' : ''} & Deploy`
                )}
              </button>
            </form>

            {currentDeployment && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="font-medium text-gray-800 mb-3">Deployment Progress</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Status</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(currentDeployment.status)}`}>
                      {getStatusText(currentDeployment.status)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Pages</span>
                    <span className="text-sm text-gray-800">{currentDeployment.pageCount}</span>
                  </div>
                  {currentDeployment.pages && currentDeployment.pages.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {currentDeployment.pages.map(page => (
                        <span key={page} className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">{page}</span>
                      ))}
                    </div>
                  )}
                  {currentDeployment.siteUrl && (
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-gray-600">URL</span>
                      <a href={currentDeployment.siteUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:underline truncate max-w-[200px]">
                        {currentDeployment.siteUrl}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Recent Deployments</h2>
            <p className="text-gray-500 mb-6">Your generated websites</p>

            {deployments.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <p>No deployments yet</p>
                <p className="text-sm mt-1">Create your first AI website above</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {deployments.map((deployment) => (
                  <div key={deployment.id} className="p-4 border border-gray-200 rounded-lg hover:border-indigo-300 transition">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium text-gray-800">{deployment.siteName}</h3>
                        <span className="text-xs text-indigo-600">{deployment.pageCount} page{deployment.pageCount > 1 ? 's' : ''}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(deployment.status)}`}>
                        {deployment.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-2">{deployment.prompt}</p>
                    {deployment.pages && deployment.pages.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {deployment.pages.slice(0, 5).map(page => (
                          <span key={page} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{page}</span>
                        ))}
                        {deployment.pages.length > 5 && (
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">+{deployment.pages.length - 5}</span>
                        )}
                      </div>
                    )}
                    {deployment.siteUrl && (
                      <a href={deployment.siteUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:underline inline-flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Visit Site
                      </a>
                    )}
                    <div className="text-xs text-gray-400 mt-2">{new Date(deployment.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Strategy Input', desc: 'Describe your business goals, target audience, and desired outcomes' },
              { step: '2', title: 'AI Analysis', desc: 'AI analyzes your strategy and generates business-aligned content' },
              { step: '3', title: 'Multi-Page Creation', desc: 'Generate 1-10 coherent pages with consistent branding and messaging' },
              { step: '4', title: 'Deploy & Optimize', desc: 'Launch on Netlify with guaranteed SEO performance' }
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold">{item.step}</span>
                </div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-white/70">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-white/60 text-sm">
        <p>AI Microtech Link - Strategy-Aware Website Generation - Powered by Google Gemini & Netlify</p>
      </footer>
    </div>
  );
}

export default App;
