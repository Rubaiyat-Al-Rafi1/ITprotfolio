import { useState, useEffect } from 'react';
import Head from 'next/head';
import { PortfolioData } from '@/lib/data';

function EmailForm({ email }: { email: string }) {
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; text: string }>({ type: null, text: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setStatus({ type: 'error', text: 'Please enter a message' });
      return;
    }

    setSending(true);
    setStatus({ type: null, text: '' });

    // Create mailto link with subject and body
    const subjectEncoded = encodeURIComponent(subject || 'Contact from Portfolio');
    const bodyEncoded = encodeURIComponent(message);
    const mailtoLink = `mailto:${email}?subject=${subjectEncoded}&body=${bodyEncoded}`;

    // Open email client
    window.location.href = mailtoLink;

    // Reset form after a short delay
    setTimeout(() => {
      setMessage('');
      setSubject('');
      setSending(false);
      setStatus({ type: 'success', text: 'Opening email client...' });
      setTimeout(() => setStatus({ type: null, text: '' }), 3000);
    }, 500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
          Subject (optional)
        </label>
        <input
          type="text"
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          placeholder="Enter subject"
        />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
          Message
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          rows={6}
          placeholder="Enter your message here..."
          required
        />
      </div>
      {status.type && (
        <div className={`p-4 rounded-xl ${
          status.type === 'error' 
            ? 'bg-red-50 border border-red-200 text-red-800' 
            : 'bg-green-50 border border-green-200 text-green-800'
        }`}>
          <div className="flex items-center gap-2">
            {status.type === 'error' ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <span className="font-medium">{status.text}</span>
          </div>
        </div>
      )}
      <button
        type="submit"
        disabled={sending}
        className="w-full px-6 py-4 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
      >
        {sending ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Sending...</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Send Message</span>
          </>
        )}
      </button>
    </form>
  );
}

export default function Home() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetch('/api/portfolio')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching portfolio:', err);
        setLoading(false);
      });
  }, []);

  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600 mb-4"></div>
          <div className="text-xl text-gray-600">Loading portfolio...</div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <div className="text-xl text-red-500">Error loading portfolio</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{data.profile.name} - Portfolio</title>
        <meta name="description" content={data.profile.bio} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Navigation */}
        <nav className="glass sticky top-0 z-50 backdrop-blur-xl shadow-lg border-b border-white/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <div className="text-2xl font-bold gradient-text">
                {data.profile.name.split(' ').map((n, i) => (
                  <span key={i} className="inline-block hover:scale-110 transition-transform duration-300">
                    {n}{' '}
                  </span>
                ))}
              </div>
              {data.profile.resume && (
                <a
                  href={data.profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  View Resume
                </a>
              )}
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="relative text-center animate-fade-in">
            <div className="inline-block mb-6">
              {data.profile.profilePicture ? (
                <div className="w-48 h-48 md:w-56 md:h-56 lg:w-64 lg:h-64 mx-auto rounded-full overflow-hidden shadow-2xl transform hover:scale-110 transition-transform duration-300 ring-4 ring-primary-200">
                  <img 
                    src={data.profile.profilePicture} 
                    alt={data.profile.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.parentElement!.innerHTML = `
                        <div class="w-full h-full bg-gradient-to-br from-primary-400 to-indigo-600 flex items-center justify-center">
                          <span class="text-6xl md:text-7xl lg:text-8xl font-bold text-white">${data.profile.name.charAt(0)}</span>
                        </div>
                      `;
                    }}
                  />
                </div>
              ) : (
                <div className="w-48 h-48 md:w-56 md:h-56 lg:w-64 lg:h-64 mx-auto bg-gradient-to-br from-primary-400 to-indigo-600 rounded-full flex items-center justify-center shadow-2xl transform hover:scale-110 transition-transform duration-300 ring-4 ring-primary-200">
                  <span className="text-6xl md:text-7xl lg:text-8xl font-bold text-white">
                    {data.profile.name.charAt(0)}
                  </span>
                </div>
              )}
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-6 leading-tight">
              <span className="gradient-text">{data.profile.name}</span>
            </h1>
            <div className="flex items-center justify-center mb-4">
              <div className="h-1 w-20 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
            </div>
            <p className="text-2xl md:text-3xl text-gray-700 mb-3 font-semibold">
              {data.profile.title}
            </p>
            <p className="text-lg md:text-xl text-gray-600 mb-8 font-medium">
              {data.profile.organization} <span className="text-primary-500">•</span> {data.profile.institution}
            </p>
            <div className="max-w-4xl mx-auto">
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/20">
                {data.profile.bio}
              </p>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              <div className="px-6 py-3 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                {data.profile.experience} Experience
              </div>
              <div className="px-6 py-3 bg-white/80 backdrop-blur-sm text-gray-700 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 border border-gray-200">
                {data.profile.role}
              </div>
            </div>
          </div>
        </section>

        {/* Experience Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16 animate-slide-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Professional <span className="gradient-text">Experience</span>
            </h2>
            <div className="flex items-center justify-center">
              <div className="h-1 w-32 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
            </div>
          </div>
          <div className="space-y-8">
            {data.experience.map((exp, idx) => (
              <div 
                key={exp.id} 
                className="group glass rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-slide-up overflow-hidden"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {exp.image && (
                    <div className="md:w-1/3 flex-shrink-0">
                      <div className="rounded-xl overflow-hidden shadow-lg">
                        <img 
                          src={exp.image} 
                          alt={exp.position}
                          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}
                  <div className={`flex-1 ${exp.image ? 'md:w-2/3' : ''}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
                            {idx + 1}
                          </div>
                          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                            {exp.position}
                          </h3>
                        </div>
                        <p className="text-xl text-primary-600 font-semibold mb-2">{exp.organization}</p>
                        {exp.institution && (
                          <p className="text-lg text-gray-600 mb-2">{exp.institution}</p>
                        )}
                        <div className="inline-flex items-center gap-2 px-4 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {exp.duration}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-700 leading-relaxed text-lg">{exp.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-white/50 backdrop-blur-sm">
          <div className="text-center mb-16 animate-slide-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Certifications <span className="gradient-text">& Awards</span>
            </h2>
            <div className="flex items-center justify-center">
              <div className="h-1 w-32 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.certifications.map((cert, idx) => (
              <div 
                key={cert.id} 
                className="group relative bg-gradient-to-br from-primary-50 via-indigo-50 to-purple-50 rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-scale-in border border-primary-100/50 overflow-hidden"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="absolute top-4 right-4 w-16 h-16 bg-gradient-to-br from-primary-400 to-indigo-600 rounded-full opacity-20 group-hover:opacity-30 transition-opacity"></div>
                <div className="relative">
                  {cert.image && (
                    <div className="mb-4 rounded-xl overflow-hidden shadow-lg">
                      <img 
                        src={cert.image} 
                        alt={cert.title}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors">
                    {cert.title}
                  </h3>
                  <p className="text-primary-700 font-semibold mb-2">{cert.organization}</p>
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/80 rounded-full text-sm text-gray-600 mb-4">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {cert.year}
                  </div>
                  {cert.awards.length > 0 && (
                    <ul className="space-y-2 mt-4">
                      {cert.awards.map((award, awardIdx) => (
                        <li key={awardIdx} className="flex items-start gap-2 text-sm text-gray-700">
                          <span className="text-primary-500 mt-1">★</span>
                          <span>{award}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Education Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16 animate-slide-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Education <span className="gradient-text">& Teaching</span>
            </h2>
            <div className="flex items-center justify-center">
              <div className="h-1 w-32 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {data.education.map((edu, idx) => (
              <div 
                key={edu.id} 
                className="glass rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-slide-up border border-white/20 overflow-hidden"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {edu.image && (
                    <div className="md:w-1/3 flex-shrink-0">
                      <div className="rounded-xl overflow-hidden shadow-lg">
                        <img 
                          src={edu.image} 
                          alt={edu.degree}
                          className="w-full h-48 object-cover hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}
                  <div className={`flex-1 ${edu.image ? 'md:w-2/3' : ''}`}>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{edu.degree}</h3>
                        <p className="text-lg text-primary-600 font-semibold mb-1">{edu.department}</p>
                        <p className="text-md text-gray-600 mb-3">{edu.institution}</p>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                            {edu.course}
                          </span>
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                            {edu.duration}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Skills Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-white/50 backdrop-blur-sm">
          <div className="text-center mb-16 animate-slide-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Skills <span className="gradient-text">& Expertise</span>
            </h2>
            <div className="flex items-center justify-center">
              <div className="h-1 w-32 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {data.skills.map((skill, idx) => (
              <span
                key={idx}
                className="group px-6 py-3 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-full text-sm font-semibold shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 cursor-default animate-scale-in"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        {/* Resume Section */}
        {data.profile.resume && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-white/50 backdrop-blur-sm">
            <div className="text-center mb-16 animate-slide-up">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                <span className="gradient-text">Resume</span>
              </h2>
              <div className="flex items-center justify-center">
                <div className="h-1 w-32 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
              </div>
            </div>
            <div className="glass rounded-2xl shadow-2xl p-12 max-w-3xl mx-auto text-center border border-white/20 animate-scale-in">
              <div className="space-y-6">
                <div className="mb-8">
                  <div className="w-24 h-24 mx-auto bg-gradient-to-br from-primary-400 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl mb-6">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">View My Resume</h3>
                  <p className="text-gray-600">Download or view my professional resume</p>
                </div>
                <div className="flex flex-wrap justify-center gap-4">
                  <a
                    href={data.profile.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary-500 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    View Resume
                  </a>
                  <a
                    href={data.profile.resume}
                    download
                    className="flex items-center gap-3 px-8 py-4 bg-white/80 backdrop-blur-sm text-gray-700 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 border border-gray-200"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Resume
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Contact Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16 animate-slide-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Get In <span className="gradient-text">Touch</span>
            </h2>
            <div className="flex items-center justify-center">
              <div className="h-1 w-32 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
            </div>
          </div>
          <div className="glass rounded-2xl shadow-2xl p-12 max-w-2xl mx-auto border border-white/20 animate-scale-in">
            <div className="space-y-6">
              {data.contact.email && (
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">Send me a message</h3>
                  <EmailForm email={data.contact.email} />
                </div>
              )}
              {data.contact.phone && (
                <div className="flex items-center justify-center gap-4 p-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span className="text-lg font-semibold text-gray-700">{data.contact.phone}</span>
                </div>
              )}
              {data.contact.linkedin && (
                <a 
                  href={data.contact.linkedin} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-4 p-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 border border-gray-200"
                >
                  <svg className="w-6 h-6 text-primary-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  <span className="text-lg font-semibold text-gray-700">LinkedIn Profile</span>
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Gallery Section */}
        {data.gallery && data.gallery.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center mb-16 animate-slide-up">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                <span className="gradient-text">Gallery</span>
              </h2>
              <div className="flex items-center justify-center">
                <div className="h-1 w-32 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.gallery.map((item, idx) => (
                <div
                  key={item.id}
                  className="group relative glass rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-scale-in"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm text-gray-200">{item.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white py-12 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="mb-4">
              <div className="text-2xl font-bold gradient-text bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">
                {data.profile.name}
              </div>
            </div>
            <p className="text-gray-400 mb-6">
              &copy; {new Date().getFullYear()} {data.profile.name}. All rights reserved.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="h-px w-20 bg-gradient-to-r from-transparent via-gray-600 to-transparent"></div>
              <span className="text-gray-500">Built with Next.js & Tailwind CSS</span>
              <div className="h-px w-20 bg-gradient-to-r from-transparent via-gray-600 to-transparent"></div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
