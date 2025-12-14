import { useState, useEffect, useRef } from 'react';

interface User {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
  };
}

interface Deployment {
  id: string;
  siteName: string;
  siteUrl: string;
  prompt: string;
  status: 'pending' | 'generating' | 'deploying' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  error?: string;
}

interface ApiHealth {
  status: string;
  integrations: {
    gemini: boolean;
    netlify: boolean;
  };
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

// Check if running on Netlify (for Identity widget)
const isNetlifyHosted = window.location.hostname.includes('netlify.app') || 
                        window.location.hostname.includes('netlify.com');

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [siteName, setSiteName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isDeploying, setIsDeploying] = useState(false);
  const [currentDeployment, setCurrentDeployment] = useState<Deployment | null>(null);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [error, setError] = useState('');
  const [apiStatus, setApiStatus] = useState<ApiHealth | null>(null);
  const [identityLoaded, setIdentityLoaded] = useState(false);
  const pollingRef = useRef<number | null>(null);

  // Mock user for demo mode
  const mockUser: User = {
    id: 'demo-user-123',
    email: 'demo@example.com',
    user_metadata: { full_name: 'Demo User' }
  };

  // Check API health and integrations
  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setApiStatus(data))
      .catch(() => setApiStatus(null));
  }, []);

  // Initialize Netlify Identity if hosted on Netlify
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

        window.netlifyIdentity.on('login', (user) => {
          setUser(user || null);
          window.netlifyIdentity.close();
        });

        window.netlifyIdentity.on('logout', () => {
          setUser(null);
        });
      };

      return () => {
        if (document.body.contains(script)) {
          document.body.removeChild(script);
        }
      };
    } else {
      setIdentityLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchDeployments();
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const fetchDeployments = async () => {
    try {
      const res = await fetch('/api/deployments');
      if (res.ok) {
        const data = await res.json();
        setDeployments(data.reverse());
      }
    } catch (err) {
      console.error('Failed to fetch deployments');
    }
  };

  const pollDeploymentStatus = (deploymentId: string) => {
    pollingRef.current = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/deploy/${deploymentId}/status`);
        if (res.ok) {
          const data = await res.json();
          setCurrentDeployment(prev => prev ? { ...prev, ...data } : null);
          
          if (data.status === 'completed' || data.status === 'failed') {
            if (pollingRef.current) clearInterval(pollingRef.current);
            setIsDeploying(false);
            fetchDeployments();
            if (data.status === 'failed' && data.error) {
              setError(`Deployment failed: ${data.error}`);
            }
          }
        }
      } catch (err) {
        console.error('Failed to poll status');
      }
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!siteName.trim() || !prompt.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setIsDeploying(true);
    setCurrentDeployment({
      id: '',
      siteName,
      siteUrl: '',
      prompt,
      status: 'pending',
      createdAt: new Date().toISOString()
    });

    try {
      const activeUser = user || mockUser;
      const res = await fetch('/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName,
          prompt,
          userId: activeUser.id,
          userEmail: activeUser.email
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Deployment failed');
      }

      const data = await res.json();
      setCurrentDeployment(prev => prev ? { ...prev, id: data.deploymentId } : null);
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
    if (isNetlifyHosted && window.netlifyIdentity) {
      window.netlifyIdentity.open('login');
    } else {
      // Demo mode - use mock user
      setUser(mockUser);
    }
  };

  const handleLogout = () => {
    if (isNetlifyHosted && window.netlifyIdentity) {
      window.netlifyIdentity.logout();
    }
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
      case 'generating': return 'Generating with AI...';
      case 'deploying': return 'Deploying to Netlify...';
      case 'completed': return 'Deployed';
      case 'failed': return 'Failed';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">AI</span>
            </div>
            <h1 className="text-xl font-bold text-white">Website Generator</h1>
          </div>
          <div className="flex items-center gap-4">
            {/* API Status Indicators */}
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
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg text-sm transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                disabled={!identityLoaded}
                className="px-4 py-2 bg-white text-indigo-600 font-medium rounded-lg text-sm hover:bg-white/90 transition disabled:opacity-50"
              >
                {isNetlifyHosted ? 'Login' : 'Demo Login'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Your Website</h2>
            <p className="text-gray-500 mb-6">Describe your website and let AI build it for you</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site Name
                </label>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  AI Prompt
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A modern landing page for a tech startup with a hero section, features list, and contact form..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition resize-none"
                  disabled={isDeploying}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isDeploying}
                className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-lg hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {isDeploying ? (
                  <>
                    <div className="spinner" />
                    Processing...
                  </>
                ) : (
                  'Generate & Deploy'
                )}
              </button>
            </form>

            {/* Current Deployment Status */}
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
                  {currentDeployment.siteUrl && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">URL</span>
                      <a
                        href={currentDeployment.siteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-indigo-600 hover:underline truncate max-w-[200px]"
                      >
                        {currentDeployment.siteUrl}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Deployments History */}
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
                  <div
                    key={deployment.id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-indigo-300 transition"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-800">{deployment.siteName}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(deployment.status)}`}>
                        {deployment.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-2">{deployment.prompt}</p>
                    {deployment.siteUrl && (
                      <a
                        href={deployment.siteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-indigo-600 hover:underline inline-flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Visit Site
                      </a>
                    )}
                    <div className="text-xs text-gray-400 mt-2">
                      {new Date(deployment.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-12 bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Describe', desc: 'Enter your site name and describe what you want' },
              { step: '2', title: 'Generate', desc: 'AI creates HTML content based on your prompt' },
              { step: '3', title: 'Deploy', desc: 'Your site is automatically deployed to Netlify' },
              { step: '4', title: 'Share', desc: 'Get a live URL to share with the world' }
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

      {/* Footer */}
      <footer className="text-center py-6 text-white/60 text-sm">
        <p>AI Website Generator - Powered by Google Gemini & Netlify</p>
      </footer>
    </div>
  );
}

export default App;
