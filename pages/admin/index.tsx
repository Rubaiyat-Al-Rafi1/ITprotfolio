import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { PortfolioData } from '@/lib/data';

export default function AdminPanel() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<PortfolioData | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeSection, setActiveSection] = useState<string>('profile');
  const [uploadingResume, setUploadingResume] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/verify', {
        credentials: 'include',
      });
      const result = await res.json();
      if (result.authenticated) {
        setAuthenticated(true);
        loadPortfolioData();
      } else {
        setAuthenticated(false);
      }
    } catch (error) {
      setAuthenticated(false);
    }
  };

  const loadPortfolioData = async () => {
    try {
      const res = await fetch('/api/portfolio', {
        credentials: 'include',
      });
      const portfolioData = await res.json();
      setData(portfolioData);
    } catch (error) {
      console.error('Error loading portfolio:', error);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        setAuthenticated(true);
        loadPortfolioData();
        setPassword('');
      } else {
        const error = await res.json();
        setMessage({ type: 'error', text: error.message || 'Invalid password' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Login failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    setAuthenticated(false);
    setData(null);
  };

  const handleSave = async () => {
    if (!data) return;

    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Portfolio updated successfully!' });
        setTimeout(() => setMessage(null), 5000);
      } else {
        setMessage({ type: 'error', text: 'Failed to update portfolio' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error saving portfolio' });
    } finally {
      setSaving(false);
    }
  };

  const updateField = (path: string[], value: any) => {
    if (!data) return;
    const newData = { ...data };
    let current: any = newData;
    for (let i = 0; i < path.length - 1; i++) {
      current = current[path[i]];
    }
    current[path[path.length - 1]] = value;
    setData(newData);
  };

  const addArrayItem = (path: string[], template: any) => {
    if (!data) return;
    const newData = { ...data };
    let current: any = newData;
    for (const key of path) {
      current = current[key];
    }
    current.push({ ...template, id: Date.now().toString() });
    setData(newData);
  };

  const removeArrayItem = (path: string[], index: number) => {
    if (!data) return;
    const newData = { ...data };
    let current: any = newData;
    for (const key of path) {
      current = current[key];
    }
    current.splice(index, 1);
    setData(newData);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setMessage({ type: 'error', text: 'Please upload a PDF file only' });
      return;
    }

    setUploadingResume(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const res = await fetch('/api/resume/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const result = await res.json();

      if (res.ok) {
        setMessage({ type: 'success', text: result.message || 'Resume uploaded successfully!' });
        // Reload portfolio data to get updated resume URL
        loadPortfolioData();
        setTimeout(() => setMessage(null), 5000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to upload resume' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error uploading resume. Please try again.' });
    } finally {
      setUploadingResume(false);
      // Reset file input
      e.target.value = '';
    }
  };

  if (authenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600 mb-4"></div>
          <div className="text-xl text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <>
        <Head>
          <title>Admin Login - Portfolio</title>
        </Head>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">
          <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
          <div className="relative glass-dark rounded-2xl shadow-2xl p-10 w-full max-w-md border border-gray-700/50 animate-scale-in">
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">Admin Panel</h1>
              <p className="text-gray-400">Enter your password to continue</p>
            </div>
            {message && (
              <div className={`mb-6 p-4 rounded-xl ${
                message.type === 'error' 
                  ? 'bg-red-500/20 border border-red-500/50 text-red-200' 
                  : 'bg-green-500/20 border border-green-500/50 text-green-200'
              }`}>
                <div className="flex items-center gap-2">
                  {message.type === 'error' ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  {message.text}
                </div>
              </div>
            )}
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                  placeholder="Enter admin password"
                  required
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary-600 to-indigo-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-primary-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 shadow-lg"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Logging in...
                  </span>
                ) : (
                  'Login'
                )}
              </button>
            </form>
            <div className="mt-6 text-center">
              <a href="/" className="text-sm text-gray-400 hover:text-white transition-colors">
                ← Back to Portfolio
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600 mb-4"></div>
          <div className="text-xl text-gray-600">Loading portfolio data...</div>
        </div>
      </div>
    );
  }

  const sections = [
    { id: 'profile', name: 'Profile', icon: '👤' },
    { id: 'experience', name: 'Experience', icon: '💼' },
    { id: 'certifications', name: 'Certifications', icon: '🏆' },
    { id: 'education', name: 'Education', icon: '📚' },
    { id: 'skills', name: 'Skills', icon: '⚡' },
    { id: 'contact', name: 'Contact', icon: '📧' },
    { id: 'gallery', name: 'Gallery', icon: '🖼️' },
  ];

  return (
    <>
      <Head>
        <title>Admin Panel - Portfolio</title>
      </Head>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <header className="glass sticky top-0 z-50 backdrop-blur-xl shadow-lg border-b border-white/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold gradient-text">Admin Panel</h1>
                  <p className="text-sm text-gray-600">Manage your portfolio</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <a 
                  href="/" 
                  target="_blank"
                  className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors px-4 py-2 rounded-lg hover:bg-white/50 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  View Portfolio
                </a>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors px-4 py-2 rounded-lg hover:bg-red-50 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Message */}
        {message && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 animate-slide-up">
            <div className={`p-4 rounded-xl shadow-lg ${
              message.type === 'error' 
                ? 'bg-red-50 border border-red-200 text-red-800' 
                : 'bg-green-50 border border-green-200 text-green-800'
            }`}>
              <div className="flex items-center gap-2">
                {message.type === 'error' ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                <span className="font-medium">{message.text}</span>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <aside className="lg:w-64 flex-shrink-0">
              <div className="glass rounded-2xl shadow-xl p-6 sticky top-24 border border-white/20">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Sections</h2>
                <nav className="space-y-2">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => {
                        setActiveSection(section.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                        activeSection === section.id
                          ? 'bg-gradient-to-r from-primary-500 to-indigo-600 text-white shadow-lg'
                          : 'text-gray-700 hover:bg-white/50'
                      }`}
                    >
                      <span className="text-xl">{section.icon}</span>
                      <span className="font-medium">{section.name}</span>
                    </button>
                  ))}
                </nav>
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full bg-gradient-to-r from-primary-600 to-indigo-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-primary-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 shadow-lg flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Save All Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 space-y-6">
              {/* Profile Section */}
              {activeSection === 'profile' && (
                <section className="glass rounded-2xl shadow-xl p-8 border border-white/20 animate-slide-up">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-3xl">👤</span>
                    <h2 className="text-2xl font-bold text-gray-900">Profile Information</h2>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    {[
                      { label: 'Name', path: ['profile', 'name'] },
                      { label: 'Title', path: ['profile', 'title'] },
                      { label: 'Organization', path: ['profile', 'organization'] },
                      { label: 'Institution', path: ['profile', 'institution'] },
                      { label: 'Role', path: ['profile', 'role'] },
                      { label: 'Experience', path: ['profile', 'experience'] },
                    ].map((field) => (
                      <div key={field.path.join('.')}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{field.label}</label>
                        <input
                          type="text"
                          value={(data.profile as any)[field.path[1]]}
                          onChange={(e) => updateField(field.path, e.target.value)}
                          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                    <textarea
                      value={data.profile.bio}
                      onChange={(e) => updateField(['profile', 'bio'], e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      rows={6}
                    />
                  </div>
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture URL</label>
                    <input
                      type="url"
                      value={data.profile.profilePicture || ''}
                      onChange={(e) => updateField(['profile', 'profilePicture'], e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      placeholder="https://example.com/profile.jpg"
                    />
                    {data.profile.profilePicture && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-600 mb-2">Preview:</p>
                        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary-200">
                          <img 
                            src={data.profile.profilePicture} 
                            alt="Profile preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Resume (PDF)</label>
                    <div className="space-y-4">
                      {data.profile.resume && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                          <div className="flex items-center gap-3">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-green-800">Resume uploaded</p>
                              <a 
                                href={data.profile.resume} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs text-green-600 hover:text-green-800 underline"
                              >
                                View current resume
                              </a>
                            </div>
                          </div>
                        </div>
                      )}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {data.profile.resume ? 'Upload New Resume' : 'Upload Resume'}
                        </label>
                        <div className="flex items-center gap-4">
                          <label className="flex-1 cursor-pointer">
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              onChange={handleResumeUpload}
                              disabled={uploadingResume}
                              className="hidden"
                            />
                            <div className="w-full px-4 py-3 bg-white border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-500 transition-colors text-center">
                              {uploadingResume ? (
                                <div className="flex items-center justify-center gap-2 text-gray-600">
                                  <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                                  <span>Uploading...</span>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center gap-2">
                                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                  </svg>
                                  <span className="text-sm text-gray-600">
                                    {data.profile.resume ? 'Replace Resume (PDF only)' : 'Click to upload PDF resume'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </label>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">Maximum file size: 10MB. Only PDF files are accepted.</p>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Experience Section */}
              {activeSection === 'experience' && (
                <section className="glass rounded-2xl shadow-xl p-8 border border-white/20 animate-slide-up">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">💼</span>
                      <h2 className="text-2xl font-bold text-gray-900">Professional Experience</h2>
                    </div>
                    <button
                      onClick={() => addArrayItem(['experience'], {
                        position: '',
                        organization: '',
                        institution: '',
                        duration: '',
                        description: ''
                      })}
                      className="px-4 py-2 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-indigo-700 transform hover:scale-105 transition-all shadow-lg flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Experience
                    </button>
                  </div>
                  <div className="space-y-6">
                    {data.experience.map((exp, idx) => (
                      <div key={exp.id} className="bg-white/50 rounded-xl p-6 border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">Experience #{idx + 1}</h3>
                          <button
                            onClick={() => removeArrayItem(['experience'], idx)}
                            className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          {[
                            { label: 'Position', key: 'position' },
                            { label: 'Organization', key: 'organization' },
                            { label: 'Institution', key: 'institution' },
                            { label: 'Duration', key: 'duration' },
                          ].map((field) => (
                            <div key={field.key}>
                              <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                              <input
                                type="text"
                                value={(exp as any)[field.key]}
                                onChange={(e) => {
                                  const newExp = { ...exp, [field.key]: e.target.value };
                                  const newData = { ...data };
                                  newData.experience[idx] = newExp;
                                  setData(newData);
                                }}
                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                              />
                            </div>
                          ))}
                        </div>
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                          <input
                            type="url"
                            value={exp.image || ''}
                            onChange={(e) => {
                              const newExp = { ...exp, image: e.target.value };
                              const newData = { ...data };
                              newData.experience[idx] = newExp;
                              setData(newData);
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            placeholder="https://example.com/image.jpg"
                          />
                          {exp.image && (
                            <div className="mt-2">
                              <img 
                                src={exp.image} 
                                alt="Preview"
                                className="w-full max-w-xs h-32 object-cover rounded-lg border border-gray-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                          <textarea
                            value={exp.description}
                            onChange={(e) => {
                              const newExp = { ...exp, description: e.target.value };
                              const newData = { ...data };
                              newData.experience[idx] = newExp;
                              setData(newData);
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            rows={3}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Certifications Section */}
              {activeSection === 'certifications' && (
                <section className="glass rounded-2xl shadow-xl p-8 border border-white/20 animate-slide-up">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">🏆</span>
                      <h2 className="text-2xl font-bold text-gray-900">Certifications & Awards</h2>
                    </div>
                    <button
                      onClick={() => addArrayItem(['certifications'], {
                        title: '',
                        organization: '',
                        year: '',
                        awards: []
                      })}
                      className="px-4 py-2 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-indigo-700 transform hover:scale-105 transition-all shadow-lg flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Certification
                    </button>
                  </div>
                  <div className="space-y-6">
                    {data.certifications.map((cert, idx) => (
                      <div key={cert.id} className="bg-gradient-to-br from-primary-50 to-indigo-50 rounded-xl p-6 border border-primary-200">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">Certification #{idx + 1}</h3>
                          <button
                            onClick={() => removeArrayItem(['certifications'], idx)}
                            className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          {[
                            { label: 'Title', key: 'title' },
                            { label: 'Organization', key: 'organization' },
                            { label: 'Year', key: 'year' },
                          ].map((field) => (
                            <div key={field.key}>
                              <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                              <input
                                type="text"
                                value={(cert as any)[field.key]}
                                onChange={(e) => {
                                  const newCert = { ...cert, [field.key]: e.target.value };
                                  const newData = { ...data };
                                  newData.certifications[idx] = newCert;
                                  setData(newData);
                                }}
                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                              />
                            </div>
                          ))}
                        </div>
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                          <input
                            type="url"
                            value={cert.image || ''}
                            onChange={(e) => {
                              const newCert = { ...cert, image: e.target.value };
                              const newData = { ...data };
                              newData.certifications[idx] = newCert;
                              setData(newData);
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            placeholder="https://example.com/certificate.jpg"
                          />
                          {cert.image && (
                            <div className="mt-2">
                              <img 
                                src={cert.image} 
                                alt="Preview"
                                className="w-full max-w-xs h-32 object-cover rounded-lg border border-gray-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Awards (one per line)</label>
                          <textarea
                            value={cert.awards.join('\n')}
                            onChange={(e) => {
                              const awards = e.target.value.split('\n').filter(a => a.trim());
                              const newCert = { ...cert, awards };
                              const newData = { ...data };
                              newData.certifications[idx] = newCert;
                              setData(newData);
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            rows={3}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Education Section */}
              {activeSection === 'education' && (
                <section className="glass rounded-2xl shadow-xl p-8 border border-white/20 animate-slide-up">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">📚</span>
                      <h2 className="text-2xl font-bold text-gray-900">Education & Teaching</h2>
                    </div>
                    <button
                      onClick={() => addArrayItem(['education'], {
                        degree: '',
                        department: '',
                        institution: '',
                        course: '',
                        duration: ''
                      })}
                      className="px-4 py-2 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-indigo-700 transform hover:scale-105 transition-all shadow-lg flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Education
                    </button>
                  </div>
                  <div className="space-y-6">
                    {data.education.map((edu, idx) => (
                      <div key={edu.id} className="bg-white/50 rounded-xl p-6 border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">Education #{idx + 1}</h3>
                          <button
                            onClick={() => removeArrayItem(['education'], idx)}
                            className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          {[
                            { label: 'Degree', key: 'degree' },
                            { label: 'Department', key: 'department' },
                            { label: 'Institution', key: 'institution' },
                            { label: 'Course', key: 'course' },
                            { label: 'Duration', key: 'duration' },
                          ].map((field) => (
                            <div key={field.key} className={field.key === 'degree' || field.key === 'department' ? 'md:col-span-1' : ''}>
                              <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                              <input
                                type="text"
                                value={(edu as any)[field.key]}
                                onChange={(e) => {
                                  const newEdu = { ...edu, [field.key]: e.target.value };
                                  const newData = { ...data };
                                  newData.education[idx] = newEdu;
                                  setData(newData);
                                }}
                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                              />
                            </div>
                          ))}
                        </div>
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                          <input
                            type="url"
                            value={edu.image || ''}
                            onChange={(e) => {
                              const newEdu = { ...edu, image: e.target.value };
                              const newData = { ...data };
                              newData.education[idx] = newEdu;
                              setData(newData);
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            placeholder="https://example.com/education.jpg"
                          />
                          {edu.image && (
                            <div className="mt-2">
                              <img 
                                src={edu.image} 
                                alt="Preview"
                                className="w-full max-w-xs h-32 object-cover rounded-lg border border-gray-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Skills Section */}
              {activeSection === 'skills' && (
                <section className="glass rounded-2xl shadow-xl p-8 border border-white/20 animate-slide-up">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-3xl">⚡</span>
                    <h2 className="text-2xl font-bold text-gray-900">Skills & Expertise</h2>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Skills (one per line)</label>
                    <textarea
                      value={data.skills.join('\n')}
                      onChange={(e) => {
                        const skills = e.target.value.split('\n').filter(s => s.trim());
                        updateField(['skills'], skills);
                      }}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      rows={8}
                    />
                  </div>
                </section>
              )}

              {/* Contact Section */}
              {activeSection === 'contact' && (
                <section className="glass rounded-2xl shadow-xl p-8 border border-white/20 animate-slide-up">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-3xl">📧</span>
                    <h2 className="text-2xl font-bold text-gray-900">Contact Information</h2>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    {[
                      { label: 'Email', key: 'email', type: 'email' },
                      { label: 'Phone', key: 'phone', type: 'tel' },
                      { label: 'LinkedIn URL', key: 'linkedin', type: 'url' },
                    ].map((field) => (
                      <div key={field.key} className={field.key === 'linkedin' ? 'md:col-span-2' : ''}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{field.label}</label>
                        <input
                          type={field.type}
                          value={data.contact[field.key as keyof typeof data.contact]}
                          onChange={(e) => updateField(['contact', field.key], e.target.value)}
                          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Gallery Section */}
              {activeSection === 'gallery' && (
                <section className="glass rounded-2xl shadow-xl p-8 border border-white/20 animate-slide-up">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">🖼️</span>
                      <h2 className="text-2xl font-bold text-gray-900">Gallery</h2>
                    </div>
                    <button
                      onClick={() => addArrayItem(['gallery'], {
                        title: '',
                        image: '',
                        description: ''
                      })}
                      className="px-4 py-2 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-indigo-700 transform hover:scale-105 transition-all shadow-lg flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Gallery Item
                    </button>
                  </div>
                  <div className="space-y-6">
                    {data.gallery.map((item, idx) => (
                      <div key={item.id} className="bg-white/50 rounded-xl p-6 border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">Gallery Item #{idx + 1}</h3>
                          <button
                            onClick={() => removeArrayItem(['gallery'], idx)}
                            className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => {
                                const newItem = { ...item, title: e.target.value };
                                const newData = { ...data };
                                newData.gallery[idx] = newItem;
                                setData(newData);
                              }}
                              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                            <input
                              type="url"
                              value={item.image}
                              onChange={(e) => {
                                const newItem = { ...item, image: e.target.value };
                                const newData = { ...data };
                                newData.gallery[idx] = newItem;
                                setData(newData);
                              }}
                              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                              placeholder="https://example.com/image.jpg"
                              required
                            />
                            {item.image && (
                              <div className="mt-2">
                                <img 
                                  src={item.image} 
                                  alt="Preview"
                                  className="w-full max-w-xs h-32 object-cover rounded-lg border border-gray-300"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                          <textarea
                            value={item.description || ''}
                            onChange={(e) => {
                              const newItem = { ...item, description: e.target.value };
                              const newData = { ...data };
                              newData.gallery[idx] = newItem;
                              setData(newData);
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            rows={2}
                          />
                        </div>
                      </div>
                    ))}
                    {(!data.gallery || data.gallery.length === 0) && (
                      <div className="text-center py-12 text-gray-500">
                        <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p>No gallery items yet. Click "Add Gallery Item" to get started.</p>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
