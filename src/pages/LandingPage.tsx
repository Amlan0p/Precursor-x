import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Shield,
  Lock,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  FileSearch,
  Dna,
  Database,
  Share2,
  Gauge,
  BellRing,
  UserPlus,
  Workflow,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { ParticleCanvas } from '../components/landing/ParticleCanvas';
import { api, PublicKnowledgeGraphSummary } from '../services/api';

export const LandingPage: React.FC = () => {
  const { isAuthenticated, openLoginModal, openRegisterModal } = useAuth();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Real PostgreSQL-backed graph telemetry for the public landing page.
  // 'loading' until the first response; 'error' if the public endpoint is
  // unreachable — in both cases we show a neutral state, never a fabricated number.
  const [graphSummary, setGraphSummary] = useState<PublicKnowledgeGraphSummary | null>(null);
  const [graphSummaryStatus, setGraphSummaryStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    api.getPublicKnowledgeGraphSummary()
      .then((res) => {
        if (cancelled) return;
        setGraphSummary(res);
        setGraphSummaryStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setGraphSummaryStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const mobileNavItems = [
    {
      href: '#platform',
      label: 'Platform Overview',
      sublabel: 'Executive SIF detection & live precursor graph',
      tag: '01',
      icon: <ShieldAlert className="w-4 h-4 text-cyan-400" />
    },
    {
      href: '#how-it-works',
      label: 'How It Works',
      sublabel: '5-stage closed-loop operational pipeline',
      tag: '02',
      icon: <Workflow className="w-4 h-4 text-cyan-400" />
    },
    {
      href: '#capabilities',
      label: 'Capabilities',
      sublabel: '6 specialized telemetry & CAPA modules',
      tag: '03',
      icon: <Gauge className="w-4 h-4 text-cyan-400" />
    },
    {
      href: '#risk-telemetry',
      label: 'Risk Telemetry',
      sublabel: 'Temporal dynamics & barrier decay run chart',
      tag: '04',
      icon: <Activity className="w-4 h-4 text-sky-400" />
    },
    {
      href: '#human-governance',
      label: 'Human Review',
      sublabel: 'Accredited specialist triage & sign-off',
      tag: '05',
      icon: <CheckCircle2 className="w-4 h-4 text-white" />
    }
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleEnterPlatform = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      openLoginModal();
    }
  };

  const handleCapabilityClick = (route: string) => {
    if (isAuthenticated) {
      navigate(route);
    } else {
      openLoginModal();
    }
  };

  return (
    <div className="technical-grid relative selection:bg-cyan-500/30 selection:text-cyan-200 min-h-screen bg-[#090d16] text-[#f1f5f9] overflow-x-hidden font-sans">
      {/* Interactive Dynamic Safety Intelligence Particle Field Canvas */}
      <ParticleCanvas />

      {/* Progressive blur & vanish curtain beneath LandingPage top bar */}
      <div
        aria-hidden="true"
        className={`fixed top-0 left-0 right-0 z-40 pointer-events-none transition-opacity duration-200 ${
          isScrolled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ height: '126px' }}
      >
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: '126px',
            backdropFilter: 'blur(3px)',
            WebkitBackdropFilter: 'blur(3px)',
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 58%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 58%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: '104px',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: '120px',
            background:
              'linear-gradient(to bottom, #090d16 0%, #090d16 58%, rgba(9,13,22,0.78) 72%, rgba(9,13,22,0.34) 86%, rgba(9,13,22,0) 100%)',
          }}
        />
      </div>

      {/* Fixed Technical Navigation Bar */}
      <header
        id="main-nav"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-slate-800/80 ${
          isScrolled ? 'bg-[#090d16] shadow-lg' : 'bg-[#090d16]/85 backdrop-blur-md'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 xl:px-8 h-16 flex items-center justify-between gap-x-2 lg:gap-x-3 xl:gap-x-4">
          {/* Brand & Telemetry Status */}
          <div className="flex items-center min-w-0 shrink-0 space-x-3 xl:space-x-4">
            <a href="#" className="flex items-center space-x-2.5 sm:space-x-3 group min-w-0 shrink-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded border border-cyan-500/40 bg-cyan-950/40 flex items-center justify-center text-cyan-400 group-hover:border-cyan-400 transition-colors shadow-[0_0_12px_rgba(56,189,248,0.2)]">
                <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-2 whitespace-nowrap">
                  <span className="font-mono font-bold tracking-wider text-sm sm:text-base text-white">PRECURSOR-X</span>
                  <span className="hidden sm:inline-block text-[10px] font-mono font-semibold tracking-wide px-1.5 py-0.5 rounded bg-slate-800/90 text-cyan-400 border border-cyan-500/20">
                    v4.8
                  </span>
                </div>
                <p className="hidden sm:block text-[11px] text-slate-400 font-sans tracking-tight truncate">Safety Intelligence Platform</p>
              </div>
            </a>

            {/* Telemetry status: only shown once there is ample room alongside the full nav, to stop it crowding "Human Review" / REQUEST ACCESS at lg/xl widths */}
            <div className="hidden 2xl:flex items-center space-x-2 pl-4 border-l border-slate-800 text-xs font-mono font-semibold tracking-wide text-slate-400 whitespace-nowrap shrink-0">
              <span className="inline-block w-2 h-2 rounded-full bg-sky-300 animate-pulse shadow-[0_0_8px_#7dd3fc]"></span>
              <span className="text-slate-300">SYSTEM ONLINE</span>
              <span className="text-slate-600">//</span>
              <span className="text-slate-400">US-EAST-1</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-x-3 xl:gap-x-6 2xl:gap-x-8 text-[13px] xl:text-sm font-medium text-slate-300 whitespace-nowrap shrink-0">
            <a href="#platform" className="hover:text-cyan-400 transition-colors">
              Platform
            </a>
            <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">
              How It Works
            </a>
            <a href="#capabilities" className="hover:text-cyan-400 transition-colors">
              Capabilities
            </a>
            <a href="#risk-telemetry" className="hover:text-cyan-400 transition-colors">
              Risk Telemetry
            </a>
            <a href="#human-governance" className="hover:text-cyan-400 transition-colors">
              Human Review
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center shrink-0 space-x-2 xl:space-x-2.5">
            <button
              onClick={openRegisterModal}
              className="hidden sm:inline-flex items-center whitespace-nowrap px-2.5 xl:px-3.5 py-1.5 text-[11px] xl:text-xs font-mono font-medium rounded border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white transition-all bg-slate-900/50 cursor-pointer"
            >
              REQUEST ACCESS
            </button>
            <button
              onClick={handleEnterPlatform}
              className="hidden sm:inline-flex items-center whitespace-nowrap space-x-1.5 px-3 xl:px-4 py-1.5 text-[11px] xl:text-xs font-mono font-semibold rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all shadow-[0_0_15px_rgba(56,189,248,0.35)] hover:shadow-[0_0_20px_rgba(56,189,248,0.5)] cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isAuthenticated ? 'CONSOLE' : 'LOGIN'}</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden flex items-center justify-center w-9 h-9 shrink-0 rounded-lg border transition-all cursor-pointer shadow-sm ${
                mobileMenuOpen
                  ? 'border-cyan-500/60 bg-cyan-950/60 text-cyan-400 shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                  : 'border-slate-700/80 bg-slate-900/80 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400'
              }`}
              aria-label="Toggle mobile navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-cyan-400" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-menu"
            className="lg:hidden border-b border-cyan-500/30 bg-[#090d16]/98 backdrop-blur-2xl shadow-2xl transition-all duration-300 overflow-hidden"
          >
            {/* Top accent glowing separator */}
            <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

            <div className="px-4 py-4 space-y-4">
              {/* Telemetry status badge */}
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] font-mono font-semibold tracking-wide text-slate-400">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-sky-300 animate-pulse shadow-[0_0_8px_#7dd3fc]" />
                  <span className="text-slate-200 font-semibold">PRECURSOR-X OS</span>
                  <span className="text-cyan-400 text-[10px] px-1.5 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30">
                    v4.8
                  </span>
                </div>
                <span className="text-slate-500">STATION: US-EAST-1</span>
              </div>

              {/* Navigation Items Cards */}
              <div className="space-y-1.5">
                {mobileNavItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-800/80 bg-slate-900/50 hover:bg-slate-800/80 hover:border-cyan-500/40 text-slate-200 hover:text-white transition-all group"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg border border-slate-800 bg-slate-950/70 flex items-center justify-center group-hover:border-cyan-500/40 transition-colors shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <div className="text-xs font-mono font-semibold group-hover:text-cyan-300 transition-colors">
                          {item.label}
                        </div>
                        <div className="text-[10px] font-sans text-slate-400">
                          {item.sublabel}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1.5 text-slate-500 group-hover:text-cyan-400 transition-colors font-mono font-bold tracking-wide text-[10px] shrink-0">
                      <span>{item.tag}</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </a>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleEnterPlatform();
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-xs tracking-wider transition-all shadow-[0_0_15px_rgba(56,189,248,0.35)] flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isAuthenticated ? 'ENTER CONSOLE' : 'SIGN IN TO TELEMETRY'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openRegisterModal();
                  }}
                  className="w-full py-2 px-4 rounded-lg border border-slate-700/80 hover:border-slate-500 bg-slate-900/60 text-slate-300 hover:text-white font-mono font-semibold tracking-wide text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5 text-cyan-400" />
                  <span>REQUEST ACCESS</span>
                </button>
              </div>

              {/* Micro Disclaimer */}
              <div className="pt-1 text-center text-[10px] font-mono font-semibold text-slate-500 tracking-wider">
                DEMO ENVIRONMENT • SYNTHETIC DATA • CCPS PSM
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <main id="platform" className="relative z-10 pt-28 sm:pt-36 lg:pt-44 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Headline & Value Prop */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-semibold tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
              <span>DEMO ENVIRONMENT • SYNTHETIC SAFETY TELEMETRY // IOGP 459 & ISO-45001</span>
            </div>

            <h1 className="font-headline text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              SEE THE <span className="text-gradient-highlight">PRECURSOR.</span>
              <br />
              BEFORE IT BECOMES
              <br />
              THE INCIDENT.
            </h1>

            <p className="text-base sm:text-lg text-slate-400 max-w-2xl font-normal leading-relaxed">
              PRECURSOR-X transforms operational safety data into early-warning intelligence by identifying emerging precursor patterns, barrier degradation, systemic risk, and precision opportunities for preventive intervention.
            </p>

            {/* CTA Cluster */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                onClick={handleEnterPlatform}
                className="inline-flex justify-center items-center space-x-2 px-6 py-3 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-sm tracking-wide transition-all shadow-[0_0_20px_rgba(56,189,248,0.4)] cursor-pointer"
              >
                <span>ENTER PRECURSOR-X</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex justify-center items-center space-x-2 px-6 py-3 rounded border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-mono font-semibold tracking-wide text-sm transition-all bg-slate-900/40"
              >
                <span>EXPLORE PLATFORM</span>
                <ChevronDown className="w-4 h-4" />
              </a>
            </div>

            {/* Telemetry Status Strip */}
            <div className="pt-6 border-t border-slate-800/80">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] font-mono font-semibold tracking-wide text-slate-400">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  <span>AI ENGINE READY</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  <span>TELEMETRY ONLINE</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  <span>PRECURSOR ACTIVE</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-300"></span>
                  <span>HUMAN REVIEW ON</span>
                </div>
              </div>
              <div className="pt-2 text-[10px] font-mono font-semibold text-slate-500 tracking-wider">
                ENV: PRODUCTION MIRROR <span className="mx-2">•</span>{' '}
                <span className="text-cyan-500/80">DEMO ENVIRONMENT • SYNTHETIC DATA</span>
              </div>
            </div>
          </div>

          {/* Hero Telemetry Visualization */}
          <div className="lg:col-span-5 relative">
            <div className="rounded-xl border border-slate-800/90 bg-[#0f131c]/90 backdrop-blur-md p-5 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 text-xs font-mono font-semibold tracking-wide">
                <div className="flex items-center space-x-2 text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
                  <span className="font-semibold text-white">LIVE SIF PRECURSOR GRAPH</span>
                </div>
                <span className="text-[10px] text-cyan-400 bg-cyan-950/70 border border-cyan-500/30 px-2 py-0.5 rounded">
                  SAMPLING 12ms
                </span>
              </div>

              {/* Decorative Flow Graph SVG — showcase-only, not wired to backend data. */}
              {/* Desktop/tablet composition */}
              <div className="hidden sm:flex py-3 items-center justify-center relative w-full">
                <svg viewBox="0 0 460 308" className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <pattern id="heroDotGrid" width="22" height="22" patternUnits="userSpaceOnUse">
                      <circle cx="1.2" cy="1.2" r="0.9" fill="#1e2d45" />
                    </pattern>
                    <radialGradient id="heroBlueGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="heroRedGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="heroLineBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.55" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.95" />
                    </linearGradient>
                    <linearGradient id="heroLineWhite" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#f8fafc" stopOpacity="0.9" />
                    </linearGradient>
                    <linearGradient id="heroMeterFill" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#f87171" />
                    </linearGradient>
                    <filter id="heroCardShadow" x="-15%" y="-15%" width="130%" height="145%">
                      <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#020617" floodOpacity="0.65" />
                    </filter>
                    <filter id="heroPulseGlow" x="-100%" y="-100%" width="300%" height="300%">
                      <feGaussianBlur stdDeviation="2.8" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <marker id="heroArrowRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f87171" />
                    </marker>
                    <marker id="heroArrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                    </marker>
                    <marker id="heroArrowWhite" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f1f5f9" />
                    </marker>
                  </defs>

                  {/* Subtle dot grid & ambient glows */}
                  <rect width="460" height="308" rx="12" fill="url(#heroDotGrid)" opacity="0.7" />
                  <ellipse cx="232" cy="156" rx="115" ry="90" fill="url(#heroBlueGlow)" />
                  <ellipse cx="386" cy="78" rx="85" ry="62" fill="url(#heroRedGlow)" />

                  {/* Stage headers */}
                  <text x="72" y="24" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="600" letterSpacing="0.1em" fontFamily="IBM Plex Mono">
                    SIGNALS
                  </text>
                  <text x="232" y="24" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontWeight="600" letterSpacing="0.1em" fontFamily="IBM Plex Mono">
                    DETECTION
                  </text>
                  <text x="386" y="24" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontWeight="600" letterSpacing="0.1em" fontFamily="IBM Plex Mono">
                    RESPONSE
                  </text>

                  {/* Subtle vertical guide lines */}
                  <line x1="148" y1="34" x2="148" y2="286" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 5" opacity="0.6" />
                  <line x1="312" y1="34" x2="312" y2="286" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 5" opacity="0.6" />

                  {/* Smooth curved Bézier flow connectors */}
                  <path
                    id="heroPathEvent"
                    d="M 134 78 C 154 78, 144 142, 160 142"
                    fill="none"
                    stroke="url(#heroLineBlue)"
                    strokeWidth="2"
                    markerEnd="url(#heroArrowBlue)"
                  />
                  <path
                    id="heroPathFacility"
                    d="M 134 236 C 154 236, 144 170, 160 170"
                    fill="none"
                    stroke="#64748b"
                    strokeOpacity="0.65"
                    strokeWidth="1.6"
                  />
                  <path
                    id="heroPathBarrier"
                    d="M 304 142 C 318 142, 306 78, 322 78"
                    fill="none"
                    stroke="#f87171"
                    strokeWidth="2.1"
                    strokeDasharray="4 3"
                    markerEnd="url(#heroArrowRed)"
                  />
                  <path
                    id="heroPathIntervention"
                    d="M 304 170 C 318 170, 306 236, 322 236"
                    fill="none"
                    stroke="url(#heroLineWhite)"
                    strokeWidth="2"
                    markerEnd="url(#heroArrowWhite)"
                  />

                  {/* Subtle ambient halo around focal connectors */}
                  <path d="M 304 142 C 318 142, 306 78, 322 78" fill="none" stroke="#f87171" strokeOpacity="0.18" strokeWidth="6" />
                  <path d="M 134 78 C 154 78, 144 142, 160 142" fill="none" stroke="#38bdf8" strokeOpacity="0.16" strokeWidth="5" />

                  {/* Traveling signal pulses */}
                  <circle r="3" fill="#38bdf8" filter="url(#heroPulseGlow)">
                    <animateMotion dur="2.6s" repeatCount="indefinite" path="M 134 78 C 154 78, 144 142, 160 142" />
                  </circle>
                  <circle r="3" fill="#f87171" filter="url(#heroPulseGlow)">
                    <animateMotion dur="2.0s" repeatCount="indefinite" path="M 304 142 C 318 142, 306 78, 322 78" />
                  </circle>
                  <circle r="2.8" fill="#f1f5f9" filter="url(#heroPulseGlow)">
                    <animateMotion dur="2.9s" repeatCount="indefinite" path="M 304 170 C 318 170, 306 236, 322 236" />
                  </circle>

                  {/* Node 1: Event (Top-Left, White / Nominal) */}
                  <g transform="translate(12, 46)" filter="url(#heroCardShadow)">
                    <rect width="122" height="64" rx="11" fill="#0d1726" stroke="#cbd5e1" strokeOpacity="0.32" strokeWidth="1.2" />
                    <rect x="0" y="9" width="3.5" height="46" rx="1.75" fill="#e2e8f0" />
                    <text x="12" y="19" fill="#cbd5e1" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                      EVENT
                    </text>
                    <circle cx="109" cy="16" r="2.8" fill="#f8fafc" />
                    <text x="12" y="36" fill="#f8fafc" fontSize="11.5" fontWeight="600" fontFamily="Inter">
                      #NM-0941
                    </text>
                    <text x="12" y="51" fill="#94a3b8" fontSize="8.5" fontFamily="IBM Plex Mono">
                      H2S Sensor Drift
                    </text>
                    <circle cx="122" cy="32" r="3.2" fill="#0d1726" stroke="#e2e8f0" strokeWidth="1.5" />
                  </g>

                  {/* Node 2: Facility (Bottom-Left, Slate / Context) */}
                  <g transform="translate(12, 204)" filter="url(#heroCardShadow)">
                    <rect width="122" height="64" rx="11" fill="#0d1726" stroke="#94a3b8" strokeOpacity="0.28" strokeWidth="1.2" />
                    <rect x="0" y="9" width="3.5" height="46" rx="1.75" fill="#94a3b8" />
                    <text x="12" y="19" fill="#94a3b8" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                      FACILITY
                    </text>
                    <circle cx="109" cy="16" r="2.8" fill="#cbd5e1" />
                    <text x="12" y="36" fill="#f8fafc" fontSize="11.5" fontWeight="600" fontFamily="Inter">
                      Permian TK-402
                    </text>
                    <text x="12" y="51" fill="#94a3b8" fontSize="8.5" fontFamily="IBM Plex Mono">
                      Turnaround · U2
                    </text>
                    <circle cx="122" cy="32" r="3.2" fill="#0d1726" stroke="#94a3b8" strokeWidth="1.5" />
                  </g>

                  {/* Node 3: Precursor Hub (Center, Blue Primary Focal Card) */}
                  <g transform="translate(164, 110)" filter="url(#heroCardShadow)">
                    <rect x="-5" y="-5" width="146" height="102" rx="15" fill="none" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="5 3" />
                    <rect width="136" height="92" rx="12" fill="#0b2038" stroke="#38bdf8" strokeOpacity="0.88" strokeWidth="1.6" />
                    <rect x="0" y="10" width="4" height="72" rx="2" fill="#38bdf8" />
                    <text x="13" y="21" fill="#7dd3fc" fontSize="8.2" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                      PRECURSOR HUB
                    </text>
                    <circle cx="122" cy="18" r="3.2" fill="#38bdf8" className="animate-pulse" />
                    <text x="13" y="40" fill="#ffffff" fontSize="13" fontWeight="700" fontFamily="Inter">
                      PREC-219
                    </text>
                    <text x="13" y="54" fill="#bae6fd" fontSize="8.5" fontFamily="IBM Plex Mono">
                      Isolation Gap · H2S
                    </text>
                    {/* Embedded SIF risk potential bar */}
                    <text x="13" y="70" fill="#94a3b8" fontSize="7.3" fontWeight="600" fontFamily="IBM Plex Mono">
                      SIF POTENTIAL
                    </text>
                    <text x="123" y="70" textAnchor="end" fill="#fca5a5" fontSize="7.6" fontWeight="700" fontFamily="IBM Plex Mono">
                      87.4%
                    </text>
                    <rect x="13" y="76" width="110" height="5" rx="2.5" fill="#172a45" />
                    <rect x="13" y="76" width="96" height="5" rx="2.5" fill="url(#heroMeterFill)" />
                    {/* Left & Right anchor ports */}
                    <circle cx="0" cy="32" r="3.5" fill="#0b2038" stroke="#38bdf8" strokeWidth="1.6" />
                    <circle cx="0" cy="60" r="3.2" fill="#0b2038" stroke="#94a3b8" strokeWidth="1.4" />
                    <circle cx="136" cy="32" r="3.5" fill="#0b2038" stroke="#f87171" strokeWidth="1.6" />
                    <circle cx="136" cy="60" r="3.5" fill="#0b2038" stroke="#f8fafc" strokeWidth="1.6" />
                  </g>

                  {/* Node 4: Barrier (Top-Right, Red Danger) */}
                  <g transform="translate(326, 46)" filter="url(#heroCardShadow)">
                    <rect width="122" height="64" rx="11" fill="#2c0f16" stroke="#f87171" strokeOpacity="0.8" strokeWidth="1.4" />
                    <rect x="0" y="9" width="3.5" height="46" rx="1.75" fill="#f87171" />
                    <text x="12" y="19" fill="#fca5a5" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                      BARRIER · FAIL
                    </text>
                    <circle cx="109" cy="16" r="3" fill="#f87171" className="animate-pulse" />
                    <text x="12" y="36" fill="#ffffff" fontSize="11.5" fontWeight="600" fontFamily="Inter">
                      Barrier-17
                    </text>
                    <text x="12" y="51" fill="#fecaca" fontSize="8.5" fontFamily="IBM Plex Mono">
                      Decay Detected
                    </text>
                    <circle cx="0" cy="32" r="3.2" fill="#2c0f16" stroke="#f87171" strokeWidth="1.5" />
                  </g>

                  {/* Node 5: Intervention (Bottom-Right, White / Safe Sign-off) */}
                  <g transform="translate(326, 204)" filter="url(#heroCardShadow)">
                    <rect width="122" height="64" rx="11" fill="#101f33" stroke="#e2e8f0" strokeOpacity="0.45" strokeWidth="1.3" />
                    <rect x="0" y="9" width="3.5" height="46" rx="1.75" fill="#f8fafc" />
                    <text x="12" y="19" fill="#e2e8f0" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                      INTERVENTION
                    </text>
                    <circle cx="109" cy="16" r="2.8" fill="#ffffff" />
                    <text x="12" y="36" fill="#ffffff" fontSize="11.5" fontWeight="600" fontFamily="Inter">
                      SWA Sign-Off
                    </text>
                    <text x="12" y="51" fill="#cbd5e1" fontSize="8.5" fontFamily="IBM Plex Mono">
                      Human Verified
                    </text>
                    <circle cx="0" cy="32" r="3.2" fill="#101f33" stroke="#f8fafc" strokeWidth="1.5" />
                  </g>

                  {/* Compact bottom telemetry strip */}
                  <g transform="translate(12, 286)">
                    <circle cx="4" cy="6" r="2.5" fill="#38bdf8" />
                    <text x="12" y="9" fill="#64748b" fontSize="7.8" fontWeight="600" fontFamily="IBM Plex Mono">
                      4 SIGNALS CORRELATED
                    </text>
                    <text x="436" y="9" textAnchor="end" fill="#7dd3fc" fontSize="7.8" fontWeight="600" fontFamily="IBM Plex Mono">
                      CONFIDENCE 94.2%
                    </text>
                  </g>
                </svg>
              </div>

              {/* Mobile composition */}
              <div className="sm:hidden py-3 relative w-full">
                <svg viewBox="0 0 320 356" className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <pattern id="heroDotGridMobile" width="20" height="20" patternUnits="userSpaceOnUse">
                      <circle cx="1" cy="1" r="0.8" fill="#1e2d45" />
                    </pattern>
                    <linearGradient id="heroMeterFillMobile" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#f87171" />
                    </linearGradient>
                  </defs>
                  <rect width="320" height="356" rx="10" fill="url(#heroDotGridMobile)" opacity="0.65" />

                  {/* Connectors */}
                  <path d="M 82 72 C 82 96, 132 96, 132 122" fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeOpacity="0.85" />
                  <path d="M 238 72 C 238 96, 188 96, 188 122" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeOpacity="0.65" />
                  <path d="M 132 214 C 132 242, 82 242, 82 268" fill="none" stroke="#f87171" strokeWidth="2" strokeDasharray="4 3" />
                  <path d="M 188 214 C 188 242, 238 242, 238 268" fill="none" stroke="#f1f5f9" strokeWidth="1.8" strokeOpacity="0.85" />

                  {/* Traveling pulses */}
                  <circle r="2.8" fill="#38bdf8">
                    <animateMotion dur="2.4s" repeatCount="indefinite" path="M 82 72 C 82 96, 132 96, 132 122" />
                  </circle>
                  <circle r="2.8" fill="#f87171">
                    <animateMotion dur="2.0s" repeatCount="indefinite" path="M 132 214 C 132 242, 82 242, 82 268" />
                  </circle>

                  {/* Top Row: Event + Facility */}
                  <g transform="translate(14, 16)">
                    <rect width="136" height="56" rx="10" fill="#0d1726" stroke="#cbd5e1" strokeOpacity="0.35" />
                    <rect x="0" y="8" width="3" height="40" rx="1.5" fill="#e2e8f0" />
                    <text x="11" y="18" fill="#cbd5e1" fontSize="7.5" fontWeight="700" fontFamily="IBM Plex Mono">EVENT</text>
                    <text x="11" y="34" fill="#fff" fontSize="11" fontWeight="600" fontFamily="Inter">#NM-0941</text>
                    <text x="11" y="47" fill="#94a3b8" fontSize="7.8" fontFamily="IBM Plex Mono">H2S Drift</text>
                  </g>
                  <g transform="translate(170, 16)">
                    <rect width="136" height="56" rx="10" fill="#0d1726" stroke="#94a3b8" strokeOpacity="0.3" />
                    <rect x="0" y="8" width="3" height="40" rx="1.5" fill="#94a3b8" />
                    <text x="11" y="18" fill="#94a3b8" fontSize="7.5" fontWeight="700" fontFamily="IBM Plex Mono">FACILITY</text>
                    <text x="11" y="34" fill="#fff" fontSize="11" fontWeight="600" fontFamily="Inter">Permian TK-402</text>
                    <text x="11" y="47" fill="#94a3b8" fontSize="7.8" fontFamily="IBM Plex Mono">Unit 2</text>
                  </g>

                  {/* Center Precursor Hub */}
                  <g transform="translate(52, 122)">
                    <rect x="-4" y="-4" width="224" height="100" rx="14" fill="none" stroke="#38bdf8" strokeOpacity="0.5" strokeDasharray="5 3" />
                    <rect width="216" height="92" rx="12" fill="#0b2038" stroke="#38bdf8" strokeWidth="1.5" />
                    <rect x="0" y="10" width="4" height="72" rx="2" fill="#38bdf8" />
                    <text x="14" y="21" fill="#7dd3fc" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono">PRECURSOR HUB</text>
                    <circle cx="200" cy="18" r="3" fill="#38bdf8" className="animate-pulse" />
                    <text x="14" y="41" fill="#fff" fontSize="13.5" fontWeight="700" fontFamily="Inter">PREC-219</text>
                    <text x="14" y="55" fill="#bae6fd" fontSize="8.5" fontFamily="IBM Plex Mono">Isolation Gap · TK-402 H2S</text>
                    <text x="14" y="70" fill="#94a3b8" fontSize="7.5" fontFamily="IBM Plex Mono">SIF POTENTIAL</text>
                    <text x="202" y="70" textAnchor="end" fill="#fca5a5" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono">87.4%</text>
                    <rect x="14" y="76" width="188" height="5" rx="2.5" fill="#172a45" />
                    <rect x="14" y="76" width="164" height="5" rx="2.5" fill="url(#heroMeterFillMobile)" />
                  </g>

                  {/* Bottom Row: Barrier + Intervention */}
                  <g transform="translate(14, 268)">
                    <rect width="136" height="60" rx="10" fill="#2c0f16" stroke="#f87171" strokeOpacity="0.8" />
                    <rect x="0" y="8" width="3" height="44" rx="1.5" fill="#f87171" />
                    <text x="11" y="19" fill="#fca5a5" fontSize="7.5" fontWeight="700" fontFamily="IBM Plex Mono">BARRIER · FAIL</text>
                    <text x="11" y="36" fill="#fff" fontSize="11" fontWeight="600" fontFamily="Inter">Barrier-17</text>
                    <text x="11" y="49" fill="#fecaca" fontSize="7.8" fontFamily="IBM Plex Mono">Decay Detected</text>
                  </g>
                  <g transform="translate(170, 268)">
                    <rect width="136" height="60" rx="10" fill="#101f33" stroke="#e2e8f0" strokeOpacity="0.45" />
                    <rect x="0" y="8" width="3" height="44" rx="1.5" fill="#f8fafc" />
                    <text x="11" y="19" fill="#e2e8f0" fontSize="7.5" fontWeight="700" fontFamily="IBM Plex Mono">INTERVENTION</text>
                    <text x="11" y="36" fill="#fff" fontSize="11" fontWeight="600" fontFamily="Inter">SWA Sign-Off</text>
                    <text x="11" y="49" fill="#cbd5e1" fontSize="7.8" fontFamily="IBM Plex Mono">Human Verified</text>
                  </g>
                </svg>
              </div>

              {/* Micro Telemetry Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono font-semibold tracking-wide text-slate-400">
                <span>
                  VEC-HASH: <span className="text-cyan-400">#8f01b-c12</span>
                </span>
                <span>
                  CLASSIFICATION: <span className="text-rose-400 font-semibold">CRITICAL PRECURSOR</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Trust / System Metrics Strip */}
        <div className="mt-16 sm:mt-20 pt-10 pb-6 border-t border-slate-800/90">
          <div className="text-center pb-6">
            <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase">
              [ Synthetic Demonstration Data • Continuous Ingest Protocol Active ]
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-6 rounded-lg bg-slate-900/40 border border-slate-800">
              <div className="text-3xl lg:text-4xl font-mono font-bold text-white">14</div>
              <div className="text-xs font-mono font-bold tracking-wider mt-1 text-cyan-400">FACILITIES MONITORED</div>
              <p className="text-[11px] text-slate-500 mt-1">Offshore Spars, Refineries & Inland Hubs</p>
            </div>
            <div className="p-6 rounded-lg bg-slate-900/40 border border-slate-800">
              <div className="text-3xl lg:text-4xl font-mono font-bold text-cyan-400">1,284</div>
              <div className="text-xs font-mono font-bold tracking-wider mt-1 text-slate-300">SAFETY EVENTS ANALYZED</div>
              <p className="text-[11px] text-slate-500 mt-1">Near-miss logs, PTW shifts & sensor feeds</p>
            </div>
            <div className="p-6 rounded-lg bg-slate-900/40 border border-slate-800">
              <div className="text-3xl lg:text-4xl font-mono font-bold text-sky-400">327</div>
              <div className="text-xs font-mono font-bold tracking-wider mt-1 text-slate-300">PRECURSOR PATTERNS</div>
              <p className="text-[11px] text-slate-500 mt-1">Classified across 9 Life-Saving Rules</p>
            </div>
            <div className="p-6 rounded-lg bg-slate-900/40 border border-slate-800">
              <div className="text-3xl lg:text-4xl font-mono font-bold text-white">96.4%</div>
              <div className="text-xs font-mono font-bold tracking-wider mt-1 text-slate-300">BARRIER COVERAGE</div>
              <p className="text-[11px] text-slate-500 mt-1">Dynamic Bowtie & SWA intervention rate</p>
            </div>
          </div>
        </div>
      </main>

      {/* Section 7: "How PRECURSOR-X Works" Pipeline */}
      <section id="how-it-works" className="py-16 sm:py-20 lg:py-24 relative z-10 border-t border-slate-800/80 bg-[#090d16]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 space-y-3">
            <span className="inline-block mb-4 text-xs font-mono font-bold tracking-wide px-3 py-1 rounded bg-slate-800/80 text-cyan-400 border border-slate-700">
              OPERATIONAL PROCESS
            </span>
            <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-white">
              FROM EVENT DATA
              <br />
              TO PREVENTIVE ACTION.
            </h2>
            <p className="text-sm sm:text-base text-slate-400 font-normal">
              A closed-loop early warning architecture that ingests operational signals and converts subtle systemic deviations into certified risk interventions.
            </p>
          </div>

          {/* 5-Stage Connected Pipeline.
              Mobile (<md): horizontal snap-scroll carousel — each card keeps its full
              desktop padding/typography and just gets its own comfortably-wide slide,
              instead of being squeezed into a 5-up row or scaled down.
              Tablet/desktop (md+): unchanged 5-column grid. */}
          <div
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth -mx-4 px-4 pb-2
                       md:grid md:grid-cols-5 md:gap-4 md:overflow-visible md:snap-none md:mx-0 md:px-0 md:pb-0
                       relative [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {/* Stage 01 */}
            <div className="shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-center p-5 rounded-lg border border-slate-800 bg-[#0f131c]/80 flex flex-col justify-between hover:border-cyan-500/50 transition-all group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-mono font-extrabold text-cyan-400">01</span>
                  <span className="text-[10px] font-mono font-bold tracking-wide px-2 py-0.5 rounded bg-slate-800 text-slate-400">INGEST</span>
                </div>
                <h3 className="text-base font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  OBSERVE
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Collect incident reports, near-miss descriptions, PTW handovers, and sniffer telemetry across all active shifts.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-800/80 text-[10px] font-mono font-semibold text-slate-500">
                SOURCE: FIELD NLP & SENSORS
              </div>
            </div>

            {/* Stage 02 */}
            <div className="shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-center p-5 rounded-lg border border-slate-800 bg-[#0f131c]/80 flex flex-col justify-between hover:border-cyan-500/50 transition-all group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-mono font-extrabold text-cyan-400">02</span>
                  <span className="text-[10px] font-mono font-bold tracking-wide px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                    DECOMPOSE
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  EXTRACT
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Identify hazards, latent precursors, barrier states, and Life-Saving Rule breaches with causal token attribution.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-800/80 text-[10px] font-mono font-semibold text-slate-500">
                NLP TOKEN ATTRIBUTION
              </div>
            </div>

            {/* Stage 03 */}
            <div className="shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-center p-5 rounded-lg border border-slate-800 bg-[#0f131c]/80 flex flex-col justify-between hover:border-cyan-500/50 transition-all group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-mono font-extrabold text-cyan-400">03</span>
                  <span className="text-[10px] font-mono font-bold tracking-wide px-2 py-0.5 rounded bg-slate-800 text-slate-400">RELATE</span>
                </div>
                <h3 className="text-base font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  CONNECT
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Link events, hardware assets, contractor shifts, and barrier states through the Relational Safety Knowledge Graph.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-800/80 text-[10px] font-mono font-semibold text-slate-500">
                GRAPH ONTOLOGY ENGINE
              </div>
            </div>

            {/* Stage 04 */}
            <div className="shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-center p-5 rounded-lg border border-sky-400/45 bg-[#0e1b2e]/80 flex flex-col justify-between hover:border-sky-300 transition-all group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-mono font-extrabold text-sky-400">04</span>
                  <span className="text-[10px] font-mono font-bold tracking-wide px-2 py-0.5 rounded bg-sky-950/70 text-sky-300 border border-sky-400/35">
                    ANALYTICS
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2 group-hover:text-sky-300 transition-colors">
                  INTELLIGENCE
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Detect velocity shifts, recurring pattern genomes, turnaround surge vulnerabilities, and SIF escalation vectors.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-800/80 text-[10px] font-mono font-semibold text-sky-300/90">
                BAYESIAN SIF MODELING
              </div>
            </div>

            {/* Stage 05 */}
            <div className="shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-center p-5 rounded-lg border border-white/30 bg-[#111b2c]/80 flex flex-col justify-between hover:border-white/60 transition-all group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-mono font-extrabold text-white">05</span>
                  <span className="text-[10px] font-mono font-bold tracking-wide px-2 py-0.5 rounded bg-white/10 text-slate-100 border border-white/25">
                    DISPATCH
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2 group-hover:text-sky-200 transition-colors">
                  INTERVENE
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Route actionable findings to immediate SWA stand-downs, automated sentry audits, CAPA triggers, and specialist sign-off.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-800/80 text-[10px] font-mono font-semibold text-slate-300">
                HUMAN SIGN-OFF & DISPATCH
              </div>
            </div>
          </div>

          {/* Swipe affordance — mobile/tablet only, hidden once the grid takes over at md+ */}
          <div className="md:hidden text-center mt-4">
            <span className="text-[10px] font-mono font-semibold tracking-widest text-slate-500">
              ← SWIPE TO EXPLORE STAGES →
            </span>
          </div>
        </div>
      </section>

      {/* Section 8: Platform Capabilities */}
      <section id="capabilities" className="py-24 relative z-10 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">Enterprise Modules</span>
              <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-white mt-1">
                ONE SAFETY INTELLIGENCE LAYER.
              </h2>
            </div>
            <p className="text-sm text-slate-400 max-w-md mt-4 md:mt-0 font-normal">
              Six dedicated operational telemetry engines delivering end-to-end risk detection across complex industrial infrastructure.
            </p>
          </div>

          {/* 6 Capability Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div
              onClick={() => handleCapabilityClick('/report-analyzer')}
              className="p-6 rounded-lg border border-slate-800 bg-[#0f131c]/90 hover:border-cyan-500/50 hover:bg-[#131926]/90 transition-all duration-300 group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="w-10 h-10 rounded border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 flex items-center justify-center mb-4 group-hover:border-cyan-400 transition-colors">
                  <FileSearch className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                  REPORT ANALYZER
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  NLP-driven incident and near-miss analysis. Ingests raw shift descriptions, isolates SIF precursors, and calculates Bayesian fatality likelihood with token-level causal attribution.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-semibold tracking-wide text-cyan-400">
                <span className="text-[11px] text-slate-500">MODULE // R1-NLP</span>
                <span className="group-hover:translate-x-1 transition-transform flex items-center">EXPLORE &rarr;</span>
              </div>
            </div>

            {/* Card 2 */}
            <div
              onClick={() => handleCapabilityClick('/safety-dna')}
              className="p-6 rounded-lg border border-slate-800 bg-[#0f131c]/90 hover:border-cyan-500/50 hover:bg-[#131926]/90 transition-all duration-300 group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="w-10 h-10 rounded border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 flex items-center justify-center mb-4 group-hover:border-cyan-400 transition-colors">
                  <Dna className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">SAFETY DNA</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Discover recurring precursor patterns and causal chains. Clusters unstructured field reports into systemic genomic triads, identifying hidden behavioral variances before barrier collapse.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-semibold tracking-wide text-cyan-400">
                <span className="text-[11px] text-slate-500">MODULE // DNA-GEN</span>
                <span className="group-hover:translate-x-1 transition-transform flex items-center">EXPLORE &rarr;</span>
              </div>
            </div>

            {/* Card 3 */}
            <div
              onClick={() => handleCapabilityClick('/safety-memory')}
              className="p-6 rounded-lg border border-slate-800 bg-[#0f131c]/90 hover:border-cyan-500/50 hover:bg-[#131926]/90 transition-all duration-300 group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="w-10 h-10 rounded border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 flex items-center justify-center mb-4 group-hover:border-cyan-400 transition-colors">
                  <Database className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                  SAFETY MEMORY
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Search institutional safety knowledge and historical precedents. High-dimensional vector retrieval matches active field situations against historical near-misses and proven CAPA remedies.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-semibold tracking-wide text-cyan-400">
                <span className="text-[11px] text-slate-500">MODULE // VEC-CORPUS</span>
                <span className="group-hover:translate-x-1 transition-transform flex items-center">EXPLORE &rarr;</span>
              </div>
            </div>

            {/* Card 4 */}
            <div
              onClick={() => handleCapabilityClick('/knowledge-graph')}
              className="p-6 rounded-lg border border-slate-800 bg-[#0f131c]/90 hover:border-cyan-500/50 hover:bg-[#131926]/90 transition-all duration-300 group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="w-10 h-10 rounded border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 flex items-center justify-center mb-4 group-hover:border-cyan-400 transition-colors">
                  <Share2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                  KNOWLEDGE GRAPH
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Connect hazards, barriers, assets, events, and safety outcomes. A relational ontology mapping every tracked entity and its dependencies to calculate degree centrality and cascading failure probability.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-semibold tracking-wide text-cyan-400">
                <span className="text-[11px] text-slate-500">MODULE // ONTOLOGY-V4</span>
                <span className="group-hover:translate-x-1 transition-transform flex items-center">EXPLORE &rarr;</span>
              </div>
            </div>

            {/* Card 5 */}
            <div
              onClick={() => handleCapabilityClick('/risk-intelligence')}
              className="p-6 rounded-lg border border-slate-800 bg-[#0f131c]/90 hover:border-cyan-500/50 hover:bg-[#131926]/90 transition-all duration-300 group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="w-10 h-10 rounded border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 flex items-center justify-center mb-4 group-hover:border-cyan-400 transition-colors">
                  <Gauge className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                  RISK INTELLIGENCE
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Monitor risk density, facility exposure, and precursor velocity. Interactive 5×5 consequence severity matrix isolating site-specific barrier health against global industry benchmarks.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-semibold tracking-wide text-cyan-400">
                <span className="text-[11px] text-slate-500">MODULE // MATRIX-5X5</span>
                <span className="group-hover:translate-x-1 transition-transform flex items-center">EXPLORE &rarr;</span>
              </div>
            </div>

            {/* Card 6 */}
            <div
              onClick={() => handleCapabilityClick('/interventions')}
              className="p-6 rounded-lg border border-slate-800 bg-[#0f131c]/90 hover:border-cyan-500/50 hover:bg-[#131926]/90 transition-all duration-300 group flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="w-10 h-10 rounded border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 flex items-center justify-center mb-4 group-hover:border-cyan-400 transition-colors">
                  <BellRing className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                  INTERVENTIONS & CAPA
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Convert intelligence into preventive action and CAPA workflows. Dispatch targeted sentry audits, trigger Stop Work Authority protocols, and track post-intervention barrier recovery.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-semibold tracking-wide text-cyan-400">
                <span className="text-[11px] text-slate-500">MODULE // CAPA-DISPATCH</span>
                <span className="group-hover:translate-x-1 transition-transform flex items-center">EXPLORE &rarr;</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 9: Intelligence Visualization (Risk Changes Run Chart) */}
      <section id="risk-telemetry" className="py-24 relative z-10 border-t border-slate-800/80 bg-[#0c101a]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="inline-block mb-4 text-xs font-mono font-bold tracking-wide px-3 py-1 rounded bg-slate-800 text-cyan-400 border border-slate-700">
              TEMPORAL SIF DYNAMICS
            </span>
            <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-white">
              UNDERSTAND HOW RISK CHANGES.
            </h2>
            <p className="text-sm text-slate-400 font-normal">
              Visualize the continuous progression from quiet baseline drift to critical precursor acceleration, followed by immediate preventive recovery.
            </p>
          </div>

          {/* High-Fidelity Technical Telemetry Chart */}
          <div className="p-6 rounded-xl border border-slate-800 bg-[#0f131c] shadow-2xl relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-800 text-xs font-mono font-semibold tracking-wide text-slate-400">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                <span className="text-white font-semibold">RUN CHART: SIF DENSITY vs BARRIER DECAY</span>
                <span className="text-slate-600">//</span>
                <span>TARGET: US-GULF-03 (Suite B TK-402)</span>
              </div>
              <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                <span className="text-cyan-400">12-WEEK CYCLE</span>
                <span className="text-slate-500">•</span>
                <span>CONFIDENCE: 99.4%</span>
              </div>
            </div>

            {/* SVG Chart Container */}
            <div className="relative w-full">
              <svg viewBox="0 0 1060 320" className="w-full h-auto max-h-[400px]" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <linearGradient id="curveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.38" />
                    <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="breachGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="45%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#ef4444" />
                  </linearGradient>
                  <filter id="landingLineGlow" x="-5%" y="-30%" width="110%" height="160%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Grid Lines (shifted right so left Y labels never clip) */}
                <line x1="145" y1="60" x2="1015" y2="60" stroke="#243147" strokeDasharray="3 5" />
                <line x1="145" y1="120" x2="1015" y2="120" stroke="#243147" strokeDasharray="3 5" />
                <line x1="145" y1="180" x2="1015" y2="180" stroke="#243147" strokeDasharray="3 5" />
                <line x1="145" y1="240" x2="1015" y2="240" stroke="#334155" strokeWidth="1.2" />

                {/* Y Axis Labels (full clearance from x=0) */}
                <text x="132" y="64" textAnchor="end" fill="#f87171" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono">
                  CRITICAL (180)
                </text>
                <text x="132" y="124" textAnchor="end" fill="#38bdf8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono">
                  ELEVATED (120)
                </text>
                <text x="132" y="184" textAnchor="end" fill="#e2e8f0" fontSize="11" fontFamily="IBM Plex Mono">
                  NOMINAL (60)
                </text>
                <text x="132" y="244" textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
                  BASELINE (0)
                </text>

                {/* Risk Escalation Upper Limit Threshold */}
                <line
                  x1="145"
                  y1="100"
                  x2="1015"
                  y2="100"
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                  opacity="0.7"
                />
                <text x="1012" y="92" textAnchor="end" fill="#f87171" fontSize="10" fontWeight="600" fontFamily="IBM Plex Mono">
                  EXECUTIVE RISK LIMIT (150 SIF UNITS)
                </text>

                {/* Shaded Area Under Bounded Monotone Curve (never dips below y=240!) */}
                <path
                  d="M 145 240 C 200 240, 245 232, 305 224 C 365 216, 415 198, 470 176 C 520 156, 565 104, 615 72 C 660 100, 710 185, 765 220 C 815 238, 865 239, 915 240 L 1015 240 L 145 240 Z"
                  fill="url(#curveGradient)"
                />

                {/* Smooth Bounded Telemetry Curve */}
                <path
                  d="M 145 240 C 200 240, 245 232, 305 224 C 365 216, 415 198, 470 176 C 520 156, 565 104, 615 72 C 660 100, 710 185, 765 220 C 815 238, 865 239, 915 240 L 1015 240"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  filter="url(#landingLineGlow)"
                />

                {/* Breach Spike Segment (aligned along exact peak above threshold y=100) */}
                <path
                  d="M 567 104 C 585 88, 600 76, 615 72 C 632 82, 648 96, 661 106"
                  fill="none"
                  stroke="#f87171"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Vertical Preventive Intervention Marker */}
                <line x1="615" y1="42" x2="615" y2="255" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 3" strokeOpacity="0.85" />

                {/* Data Point Nodes — Red (danger), Blue (medium), White (low/safe) */}
                <circle cx="145" cy="240" r="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
                <circle cx="305" cy="224" r="5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
                <circle cx="470" cy="176" r="6" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
                <circle cx="615" cy="72" r="9" fill="#ef4444" stroke="#ffffff" strokeWidth="2.5" />
                <circle cx="765" cy="220" r="6" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
                <circle cx="915" cy="240" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                <circle cx="1015" cy="240" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />

                {/* Top Action Pill */}
                <g transform="translate(615, 38)">
                  <rect
                    x="-92"
                    y="-26"
                    width="184"
                    height="24"
                    rx="12"
                    fill="#0d1b30"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-10"
                    textAnchor="middle"
                    fill="#7dd3fc"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="IBM Plex Mono"
                  >
                    PREVENTIVE ACTION DEPLOYED
                  </text>
                </g>

                {/* Non-overlapping Peak Surge Pill (offset cleanly to the right-below peak) */}
                <g transform="translate(698, 72)">
                  <rect
                    x="-62"
                    y="-12"
                    width="124"
                    height="22"
                    rx="6"
                    fill="#3a0d16"
                    stroke="#f87171"
                    strokeWidth="1"
                  />
                  <text x="0" y="3" textAnchor="middle" fill="#fecaca" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono">
                    SURGE: W06 (168 SIF)
                  </text>
                </g>

                {/* X Axis Weeks */}
                <text x="165" y="274" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="IBM Plex Mono">
                  W01 Baseline
                </text>
                <text x="305" y="274" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="IBM Plex Mono">
                  W03 Drift
                </text>
                <text x="470" y="274" textAnchor="middle" fill="#38bdf8" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono">
                  W05 Precursor Accel.
                </text>
                <text x="615" y="274" textAnchor="middle" fill="#f87171" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono">
                  W06 SWA Dispatch
                </text>
                <text x="765" y="274" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontFamily="IBM Plex Mono">
                  W09 Stabilization
                </text>
                <text x="955" y="274" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono">
                  W12 Safe State
                </text>
              </svg>
            </div>

            {/* Legend / Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-slate-800 text-xs font-mono font-semibold">
              <div className="p-3 rounded bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400 block mb-1">STAGE 1:</span>
                <div className="text-white font-semibold">Precursor Drift (+34.2%)</div>
                <p className="text-[11px] text-slate-500 mt-1 font-sans">
                  Secondary gas sniffer bypass detected across 3 consecutive shift changeovers.
                </p>
              </div>
              <div className="p-3 rounded bg-rose-950/20 border border-rose-900/40">
                <span className="text-rose-400 block mb-1">STAGE 2:</span>
                <div className="text-white font-semibold">Critical Breach Window</div>
                <p className="text-[11px] text-slate-400 mt-1 font-sans">
                  Unverified LOTO tagout + confined space entry combined with nitrogen purge.
                </p>
              </div>
              <div className="p-3 rounded bg-white/[0.04] border border-white/20">
                <span className="text-slate-100 block mb-1">STAGE 3:</span>
                <div className="text-white font-semibold">Rapid Mitigation (-38.4%)</div>
                <p className="text-[11px] text-slate-400 mt-1 font-sans">
                  HSE Specialist dispatch & mandatory 48-hour sniffer barrier restoration verified.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Knowledge Graph Showcase */}
      <section className="py-24 relative z-10 border-t border-slate-800/80 bg-[#090d16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">Safety Ontology</span>
              <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                CONNECTING EVIDENCE
                <br />
                INTO A RELATIONAL MODEL.
              </h2>
              <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-normal">
                Industrial incidents never occur in a vacuum. PRECURSOR-X maps the hidden dependencies between physical facilities, active hazards, latent precursors, engineered barriers, human actions, and SIF outcomes.
              </p>

              <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 font-mono text-xs space-y-2">
                <div className="text-cyan-400 font-semibold mb-1">GRAPH TOPOLOGY TELEMETRY:</div>
                <div className="flex justify-between text-slate-400">
                  <span>Active Entities:</span>
                  <span className="text-white font-bold">
                    {graphSummaryStatus === 'ready' && graphSummary
                      ? `${graphSummary.nodeCount.toLocaleString()} Relational Nodes`
                      : graphSummaryStatus === 'error'
                      ? 'Unavailable'
                      : 'Loading…'}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Causal Dependencies:</span>
                  <span className="text-white font-bold">
                    {graphSummaryStatus === 'ready' && graphSummary
                      ? `${graphSummary.edgeCount.toLocaleString()} Weighted Edges`
                      : graphSummaryStatus === 'error'
                      ? 'Unavailable'
                      : 'Loading…'}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Centrality Hub:</span>
                  <span className="text-sky-400 font-bold">
                    {graphSummaryStatus === 'loading'
                      ? 'Loading…'
                      : graphSummary?.centralityHub
                      ? `${graphSummary.centralityHub.label} (${graphSummary.centralityHub.score.toFixed(2)} Rank)`
                      : 'Unavailable'}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="#human-governance"
                  className="inline-flex items-center space-x-2 text-cyan-400 hover:text-cyan-300 font-mono font-bold text-xs tracking-wider"
                >
                  <span>EXPLORE THE SAFETY ONTOLOGY ENGINE</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Graph Visual Representation */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-slate-800 bg-[#0f131c] p-6 shadow-2xl relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800 text-[11px] sm:text-xs font-mono font-semibold tracking-wide text-slate-400">
                  <span>ONTOLOGY CANVAS // ILLUSTRATIVE TOPOLOGY</span>
                  <span className="text-cyan-400 shrink-0">
                    {graphSummaryStatus === 'ready' && graphSummary && graphSummary.density !== null
                      ? `GRAPH DENSITY: ${graphSummary.density.toFixed(3)} ${graphSummary.densityLabel}`
                      : graphSummaryStatus === 'error'
                      ? 'GRAPH DENSITY: UNAVAILABLE'
                      : 'GRAPH DENSITY: LOADING…'}
                  </span>
                </div>

                <div className="hidden sm:flex py-6 items-center justify-center">
                  <svg viewBox="0 0 600 370" className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
                    <defs>
                      <pattern id="ontDotGrid" width="22" height="22" patternUnits="userSpaceOnUse">
                        <circle cx="1.2" cy="1.2" r="0.9" fill="#1e2d45" />
                      </pattern>
                      <radialGradient id="ontBlueGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                      </radialGradient>
                      <radialGradient id="ontRedGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.20" />
                        <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                      </radialGradient>
                      <filter id="ontCardShadow" x="-15%" y="-15%" width="130%" height="145%">
                        <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#020617" floodOpacity="0.62" />
                      </filter>
                      <filter id="ontPulseGlow" x="-100%" y="-100%" width="300%" height="300%">
                        <feGaussianBlur stdDeviation="2.8" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                      <marker id="ontArrowRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#f87171" />
                      </marker>
                      <marker id="ontArrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                      </marker>
                      <marker id="ontArrowWhite" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#f1f5f9" />
                      </marker>
                    </defs>

                    {/* Dot grid & ambient glow pools */}
                    <rect width="600" height="370" rx="12" fill="url(#ontDotGrid)" opacity="0.68" />
                    <ellipse cx="300" cy="184" rx="135" ry="105" fill="url(#ontBlueGlow)" />
                    <ellipse cx="508" cy="70" rx="95" ry="62" fill="url(#ontRedGlow)" />

                    {/* Column stage headers */}
                    <text x="90" y="22" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="600" letterSpacing="0.1em" fontFamily="IBM Plex Mono">
                      CONTEXT &amp; SWA
                    </text>
                    <text x="300" y="22" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontWeight="600" letterSpacing="0.1em" fontFamily="IBM Plex Mono">
                      PRIMARY HUB
                    </text>
                    <text x="510" y="22" textAnchor="middle" fill="#fca5a5" fontSize="8.5" fontWeight="600" letterSpacing="0.1em" fontFamily="IBM Plex Mono">
                      HAZARDS &amp; RULES
                    </text>

                    {/* Smooth vertical guide lines */}
                    <line x1="190" y1="32" x2="190" y2="348" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 5" opacity="0.55" />
                    <line x1="406" y1="32" x2="406" y2="348" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 5" opacity="0.55" />

                    {/* Soft connector glow halos */}
                    <path d="M 378 164 C 410 164, 404 68, 434 68" fill="none" stroke="#f87171" strokeOpacity="0.18" strokeWidth="6" />
                    <path d="M 378 184 L 434 184" fill="none" stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="6" />
                    <path d="M 162 260 C 194 260, 190 202, 218 202" fill="none" stroke="#f1f5f9" strokeOpacity="0.12" strokeWidth="5" />

                    {/* Vertical subtle link between H2S Pocket & Sniff Bypass */}
                    <path d="M 510 104 L 510 148" fill="none" stroke="#f87171" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 3" markerEnd="url(#ontArrowRed)" />

                    {/* Curved Bézier connectors */}
                    <path d="M 162 110 C 194 110, 190 166, 218 166" fill="none" stroke="#7dd3fc" strokeOpacity="0.72" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#ontArrowBlue)" />
                    <path d="M 162 260 C 194 260, 190 202, 218 202" fill="none" stroke="#f1f5f9" strokeOpacity="0.88" strokeWidth="1.9" markerEnd="url(#ontArrowWhite)" />
                    <path d="M 378 164 C 410 164, 404 68, 434 68" fill="none" stroke="#f87171" strokeOpacity="0.92" strokeWidth="2.2" markerEnd="url(#ontArrowRed)" />
                    <path d="M 378 184 L 434 184" fill="none" stroke="#38bdf8" strokeOpacity="0.92" strokeWidth="2.1" markerEnd="url(#ontArrowBlue)" />
                    <path d="M 378 204 C 410 204, 404 302, 434 302" fill="none" stroke="#f87171" strokeOpacity="0.78" strokeWidth="1.9" strokeDasharray="4 3" markerEnd="url(#ontArrowRed)" />

                    {/* Traveling signal pulses */}
                    <circle r="3" fill="#f87171" filter="url(#ontPulseGlow)">
                      <animateMotion dur="2.1s" repeatCount="indefinite" path="M 378 164 C 410 164, 404 68, 434 68" />
                    </circle>
                    <circle r="2.8" fill="#38bdf8" filter="url(#ontPulseGlow)">
                      <animateMotion dur="1.9s" repeatCount="indefinite" path="M 378 184 L 434 184" />
                    </circle>
                    <circle r="2.8" fill="#ffffff" filter="url(#ontPulseGlow)">
                      <animateMotion dur="2.5s" repeatCount="indefinite" path="M 162 260 C 194 260, 190 202, 218 202" />
                    </circle>

                    {/* Clean pill edge labels positioned away from node borders */}
                    <g transform="translate(190, 134)">
                      <rect x="-22" y="-8" width="44" height="15" rx="7.5" fill="#091322" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="0.9" />
                      <text y="2.5" textAnchor="middle" fill="#bae6fd" fontSize="6.8" fontWeight="600" fontFamily="IBM Plex Mono">HOSTS</text>
                    </g>
                    <g transform="translate(190, 236)">
                      <rect x="-27" y="-8" width="54" height="15" rx="7.5" fill="#091322" stroke="#e2e8f0" strokeOpacity="0.4" strokeWidth="0.9" />
                      <text y="2.5" textAnchor="middle" fill="#f8fafc" fontSize="6.8" fontWeight="600" fontFamily="IBM Plex Mono">MITIGATES</text>
                    </g>
                    <g transform="translate(406, 114)">
                      <rect x="-25" y="-8" width="50" height="15" rx="7.5" fill="#220b12" stroke="#f87171" strokeOpacity="0.55" strokeWidth="0.9" />
                      <text y="2.5" textAnchor="middle" fill="#fecaca" fontSize="6.8" fontWeight="600" fontFamily="IBM Plex Mono">EXPOSES</text>
                    </g>
                    <g transform="translate(406, 256)">
                      <rect x="-24" y="-8" width="48" height="15" rx="7.5" fill="#220b12" stroke="#f87171" strokeOpacity="0.45" strokeWidth="0.9" />
                      <text y="2.5" textAnchor="middle" fill="#fca5a5" fontSize="6.8" fontWeight="600" fontFamily="IBM Plex Mono">IMPAIRS</text>
                    </g>

                    {/* Left Node 1: Site B (Facility) */}
                    <g transform="translate(18, 76)" filter="url(#ontCardShadow)">
                      <rect width="144" height="68" rx="11" fill="#0d1726" stroke="#cbd5e1" strokeOpacity="0.35" strokeWidth="1.2" />
                      <rect x="0" y="9" width="3.5" height="50" rx="1.75" fill="#cbd5e1" />
                      <text x="13" y="20" fill="#cbd5e1" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                        FACILITY
                      </text>
                      <circle cx="130" cy="17" r="2.8" fill="#f8fafc" />
                      <text x="13" y="38" fill="#ffffff" fontSize="13" fontWeight="600" fontFamily="Inter">
                        Site B
                      </text>
                      <text x="13" y="54" fill="#94a3b8" fontSize="8.8" fontFamily="IBM Plex Mono">
                        Sector B4 Context
                      </text>
                      <circle cx="144" cy="34" r="3.4" fill="#0d1726" stroke="#7dd3fc" strokeWidth="1.5" />
                    </g>

                    {/* Left Node 2: SWA Halt (Safe / Intervention) */}
                    <g transform="translate(18, 226)" filter="url(#ontCardShadow)">
                      <rect width="144" height="68" rx="11" fill="#101f33" stroke="#f8fafc" strokeOpacity="0.5" strokeWidth="1.3" />
                      <rect x="0" y="9" width="3.5" height="50" rx="1.75" fill="#f8fafc" />
                      <text x="13" y="20" fill="#e2e8f0" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                        INTERVENTION
                      </text>
                      <circle cx="130" cy="17" r="2.8" fill="#ffffff" />
                      <text x="13" y="38" fill="#ffffff" fontSize="13" fontWeight="600" fontFamily="Inter">
                        SWA Halt
                      </text>
                      <text x="13" y="54" fill="#cbd5e1" fontSize="8.8" fontFamily="IBM Plex Mono">
                        Sentry Intervention
                      </text>
                      <circle cx="144" cy="34" r="3.4" fill="#101f33" stroke="#f8fafc" strokeWidth="1.5" />
                    </g>

                    {/* Center Focal Hub: CSE-402 */}
                    <g transform="translate(222, 134)" filter="url(#ontCardShadow)">
                      <rect x="-5" y="-5" width="166" height="110" rx="16" fill="none" stroke="#38bdf8" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="5 3" />
                      <rect width="156" height="100" rx="13" fill="#0b2038" stroke="#38bdf8" strokeOpacity="0.92" strokeWidth="1.8" />
                      <rect x="0" y="10" width="4" height="80" rx="2" fill="#38bdf8" />
                      <text x="14" y="22" fill="#7dd3fc" fontSize="8.2" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                        HUB · LSR RULE
                      </text>
                      <circle cx="141" cy="19" r="3.4" fill="#38bdf8" className="animate-pulse" />
                      <text x="14" y="45" fill="#ffffff" fontSize="17" fontWeight="700" fontFamily="Inter">
                        CSE-402
                      </text>
                      <text x="14" y="62" fill="#bae6fd" fontSize="9.2" fontFamily="IBM Plex Mono">
                        CSE Primary Hub
                      </text>
                      <rect x="14" y="72" width="128" height="17" rx="5" fill="#081629" stroke="#38bdf8" strokeOpacity="0.3" />
                      <text x="78" y="83" textAnchor="middle" fill="#7dd3fc" fontSize="7.4" fontWeight="600" fontFamily="IBM Plex Mono">
                        5 CAUSAL LINKS · ACTIVE
                      </text>
                      {/* Anchor ports */}
                      <circle cx="0" cy="32" r="3.6" fill="#0b2038" stroke="#7dd3fc" strokeWidth="1.6" />
                      <circle cx="0" cy="68" r="3.6" fill="#0b2038" stroke="#f8fafc" strokeWidth="1.6" />
                      <circle cx="156" cy="30" r="3.6" fill="#0b2038" stroke="#f87171" strokeWidth="1.6" />
                      <circle cx="156" cy="50" r="3.6" fill="#0b2038" stroke="#38bdf8" strokeWidth="1.6" />
                      <circle cx="156" cy="70" r="3.6" fill="#0b2038" stroke="#f87171" strokeWidth="1.6" />
                    </g>

                    {/* Right Node 1: H2S Pocket (Hazard / SIF) */}
                    <g transform="translate(438, 36)" filter="url(#ontCardShadow)">
                      <rect width="144" height="66" rx="11" fill="#2f0e16" stroke="#f87171" strokeOpacity="0.88" strokeWidth="1.5" />
                      <rect x="0" y="9" width="3.5" height="48" rx="1.75" fill="#f87171" />
                      <text x="13" y="20" fill="#fca5a5" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                        HAZARD · SIF
                      </text>
                      <circle cx="130" cy="17" r="3" fill="#f87171" className="animate-pulse" />
                      <text x="13" y="38" fill="#ffffff" fontSize="13" fontWeight="600" fontFamily="Inter">
                        H2S Pocket
                      </text>
                      <text x="13" y="53" fill="#fecaca" fontSize="8.6" fontFamily="IBM Plex Mono">
                        Toxic H2S Hazard
                      </text>
                      <circle cx="0" cy="32" r="3.4" fill="#2f0e16" stroke="#f87171" strokeWidth="1.5" />
                    </g>

                    {/* Right Node 2: Sniff Bypass (LSR Rule / Precursor) */}
                    <g transform="translate(438, 151)" filter="url(#ontCardShadow)">
                      <rect width="144" height="66" rx="11" fill="#0c223d" stroke="#38bdf8" strokeOpacity="0.72" strokeWidth="1.3" />
                      <rect x="0" y="9" width="3.5" height="48" rx="1.75" fill="#38bdf8" />
                      <text x="13" y="20" fill="#7dd3fc" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                        LSR PRECURSOR
                      </text>
                      <circle cx="130" cy="17" r="2.8" fill="#38bdf8" />
                      <text x="13" y="38" fill="#ffffff" fontSize="13" fontWeight="600" fontFamily="Inter">
                        Sniff Bypass
                      </text>
                      <text x="13" y="53" fill="#bae6fd" fontSize="8.6" fontFamily="IBM Plex Mono">
                        Sniff Omission
                      </text>
                      <circle cx="0" cy="33" r="3.4" fill="#0c223d" stroke="#38bdf8" strokeWidth="1.5" />
                    </g>

                    {/* Right Node 3: LOTO Defect (Barrier Decayed) */}
                    <g transform="translate(438, 268)" filter="url(#ontCardShadow)">
                      <rect width="144" height="66" rx="11" fill="#2b0f16" stroke="#f87171" strokeOpacity="0.68" strokeWidth="1.3" />
                      <rect x="0" y="9" width="3.5" height="48" rx="1.75" fill="#f87171" />
                      <text x="13" y="20" fill="#fca5a5" fontSize="8" fontWeight="700" letterSpacing="0.06em" fontFamily="IBM Plex Mono">
                        BARRIER · FAIL
                      </text>
                      <circle cx="130" cy="17" r="2.8" fill="#f87171" />
                      <text x="13" y="38" fill="#ffffff" fontSize="13" fontWeight="600" fontFamily="Inter">
                        LOTO Defect
                      </text>
                      <text x="13" y="53" fill="#cbd5e1" fontSize="8.6" fontFamily="IBM Plex Mono">
                        LOTO Mechanical
                      </text>
                      <circle cx="0" cy="34" r="3.4" fill="#2b0f16" stroke="#f87171" strokeWidth="1.5" />
                    </g>
                  </svg>
                </div>

                {/* Mobile vertical flow composition (crisp full-size text on narrow screens) */}
                <div className="sm:hidden py-4 flex items-center justify-center">
                  <svg viewBox="0 0 320 400" className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
                    <defs>
                      <pattern id="ontDotGridM" width="20" height="20" patternUnits="userSpaceOnUse">
                        <circle cx="1" cy="1" r="0.8" fill="#1e2d45" />
                      </pattern>
                    </defs>
                    <rect width="320" height="400" rx="10" fill="url(#ontDotGridM)" opacity="0.65" />

                    {/* Connectors */}
                    <path d="M 80 72 C 80 96, 130 96, 130 120" fill="none" stroke="#7dd3fc" strokeWidth="1.8" strokeDasharray="4 3" />
                    <path d="M 240 72 C 240 96, 190 96, 190 120" fill="none" stroke="#f1f5f9" strokeWidth="1.8" />
                    <path d="M 120 208 C 120 232, 80 232, 80 256" fill="none" stroke="#f87171" strokeWidth="2" />
                    <path d="M 200 208 C 200 232, 240 232, 240 256" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
                    <path d="M 160 208 L 160 328" fill="none" stroke="#f87171" strokeWidth="1.7" strokeDasharray="4 3" />

                    <circle r="2.8" fill="#f87171">
                      <animateMotion dur="2.1s" repeatCount="indefinite" path="M 120 208 C 120 232, 80 232, 80 256" />
                    </circle>
                    <circle r="2.6" fill="#38bdf8">
                      <animateMotion dur="2.0s" repeatCount="indefinite" path="M 200 208 C 200 232, 240 232, 240 256" />
                    </circle>

                    {/* Top Row: Site B + SWA Halt */}
                    <g transform="translate(10, 14)">
                      <rect width="142" height="58" rx="10" fill="#0d1726" stroke="#cbd5e1" strokeOpacity="0.38" />
                      <rect x="0" y="8" width="3" height="42" rx="1.5" fill="#cbd5e1" />
                      <text x="11" y="18" fill="#cbd5e1" fontSize="7.6" fontWeight="700" fontFamily="IBM Plex Mono">FACILITY</text>
                      <text x="11" y="36" fill="#fff" fontSize="12" fontWeight="600" fontFamily="Inter">Site B</text>
                      <text x="11" y="50" fill="#94a3b8" fontSize="8" fontFamily="IBM Plex Mono">Sector B4</text>
                    </g>
                    <g transform="translate(168, 14)">
                      <rect width="142" height="58" rx="10" fill="#101f33" stroke="#f8fafc" strokeOpacity="0.5" />
                      <rect x="0" y="8" width="3" height="42" rx="1.5" fill="#f8fafc" />
                      <text x="11" y="18" fill="#e2e8f0" fontSize="7.6" fontWeight="700" fontFamily="IBM Plex Mono">INTERVENTION</text>
                      <text x="11" y="36" fill="#fff" fontSize="12" fontWeight="600" fontFamily="Inter">SWA Halt</text>
                      <text x="11" y="50" fill="#cbd5e1" fontSize="8" fontFamily="IBM Plex Mono">Sentry Action</text>
                    </g>

                    {/* Center Hub: CSE-402 */}
                    <g transform="translate(52, 120)">
                      <rect x="-4" y="-4" width="224" height="96" rx="14" fill="none" stroke="#38bdf8" strokeOpacity="0.55" strokeDasharray="5 3" />
                      <rect width="216" height="88" rx="12" fill="#0b2038" stroke="#38bdf8" strokeWidth="1.6" />
                      <rect x="0" y="10" width="4" height="68" rx="2" fill="#38bdf8" />
                      <text x="14" y="21" fill="#7dd3fc" fontSize="8" fontWeight="700" fontFamily="IBM Plex Mono">HUB · LSR RULE</text>
                      <circle cx="200" cy="18" r="3" fill="#38bdf8" className="animate-pulse" />
                      <text x="14" y="44" fill="#fff" fontSize="16" fontWeight="700" fontFamily="Inter">CSE-402</text>
                      <text x="14" y="61" fill="#bae6fd" fontSize="9" fontFamily="IBM Plex Mono">CSE Primary Hub</text>
                      <text x="202" y="76" textAnchor="end" fill="#7dd3fc" fontSize="7.4" fontWeight="600" fontFamily="IBM Plex Mono">5 LINKS</text>
                    </g>

                    {/* Mid Row: H2S Pocket + Sniff Bypass */}
                    <g transform="translate(10, 256)">
                      <rect width="142" height="58" rx="10" fill="#2f0e16" stroke="#f87171" strokeOpacity="0.88" />
                      <rect x="0" y="8" width="3" height="42" rx="1.5" fill="#f87171" />
                      <text x="11" y="18" fill="#fca5a5" fontSize="7.6" fontWeight="700" fontFamily="IBM Plex Mono">HAZARD · SIF</text>
                      <text x="11" y="36" fill="#fff" fontSize="12" fontWeight="600" fontFamily="Inter">H2S Pocket</text>
                      <text x="11" y="50" fill="#fecaca" fontSize="8" fontFamily="IBM Plex Mono">Toxic H2S</text>
                    </g>
                    <g transform="translate(168, 256)">
                      <rect width="142" height="58" rx="10" fill="#0c223d" stroke="#38bdf8" strokeOpacity="0.72" />
                      <rect x="0" y="8" width="3" height="42" rx="1.5" fill="#38bdf8" />
                      <text x="11" y="18" fill="#7dd3fc" fontSize="7.6" fontWeight="700" fontFamily="IBM Plex Mono">LSR PRECURSOR</text>
                      <text x="11" y="36" fill="#fff" fontSize="12" fontWeight="600" fontFamily="Inter">Sniff Bypass</text>
                      <text x="11" y="50" fill="#bae6fd" fontSize="8" fontFamily="IBM Plex Mono">Sniff Omission</text>
                    </g>

                    {/* Bottom Center: LOTO Defect */}
                    <g transform="translate(82, 328)">
                      <rect width="156" height="56" rx="10" fill="#2b0f16" stroke="#f87171" strokeOpacity="0.7" />
                      <rect x="0" y="8" width="3" height="40" rx="1.5" fill="#f87171" />
                      <text x="12" y="18" fill="#fca5a5" fontSize="7.6" fontWeight="700" fontFamily="IBM Plex Mono">BARRIER · FAIL</text>
                      <text x="12" y="35" fill="#fff" fontSize="12" fontWeight="600" fontFamily="Inter">LOTO Defect</text>
                      <text x="12" y="48" fill="#cbd5e1" fontSize="8" fontFamily="IBM Plex Mono">LOTO Mechanical</text>
                    </g>
                  </svg>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3 text-[11px] font-mono font-semibold tracking-wide text-slate-400">
                  <div className="flex items-center space-x-4 flex-wrap gap-y-1">
                    <span className="flex items-center text-slate-200">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 mr-1.5"></span>Hub / LSR Rule
                    </span>
                    <span className="flex items-center text-slate-200">
                      <span className="w-2 h-2 rounded-full bg-rose-500 mr-1.5"></span>Hazard / SIF
                    </span>
                    <span className="flex items-center text-slate-200">
                      <span className="w-2 h-2 rounded-full bg-white mr-1.5"></span>Safe / Intervention
                    </span>
                  </div>
                  <span className="text-slate-500 whitespace-nowrap shrink-0">RELATIONAL V4.8</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 11: Human-in-the-Loop Governance */}
      <section id="human-governance" className="py-24 relative z-10 border-t border-slate-800/80 bg-[#090d16]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="inline-block mb-4 text-xs font-mono font-bold tracking-wide px-3 py-1 rounded bg-slate-800 text-cyan-400 border border-slate-700">
              REGULATORY RIGOR & ETHICS
            </span>
            <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-white">
              INTELLIGENCE WITH
              <br />
              HUMAN OVERSIGHT.
            </h2>
            <p className="text-sm sm:text-base text-slate-400 font-normal">
              PRECURSOR-X is engineered to empower safety directors and operational specialists — never to replace them. Accredited human certification is required before committing to the institutional safety ledger.
            </p>
          </div>

          {/* Human Verification Workflow Stages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-xs font-mono font-bold tracking-wide text-cyan-400 mb-1">01. INGEST</div>
              <div className="font-bold text-white text-sm">AI DETECTION</div>
              <p className="text-[11px] text-slate-400 mt-2">NLP Token flagging & Bayesian score</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-xs font-mono font-bold tracking-wide text-cyan-400 mb-1">02. REVIEW</div>
              <div className="font-bold text-white text-sm">SPECIALIST AUDIT</div>
              <p className="text-[11px] text-slate-400 mt-2">HSE Officer inspects token weights</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-xs font-mono font-bold tracking-wide text-cyan-400 mb-1">03. TUNE</div>
              <div className="font-bold text-white text-sm">CALIBRATION</div>
              <p className="text-[11px] text-slate-400 mt-2">Human override & rule mapping</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
              <div className="text-xs font-mono font-bold tracking-wide text-cyan-400 mb-1">04. RECORD</div>
              <div className="font-bold text-white text-sm">CERTIFICATION</div>
              <p className="text-[11px] text-slate-400 mt-2">SHA-256 cryptographic sign-off</p>
            </div>
            <div className="p-4 rounded-lg bg-white/[0.05] border border-white/25 text-center">
              <div className="text-xs font-mono font-bold tracking-wide text-white mb-1">05. SECURE</div>
              <div className="font-bold text-white text-sm">PREVENTIVE ACTION</div>
              <p className="text-[11px] text-slate-300 mt-2">Site-wide barrier mandate executed</p>
            </div>
          </div>

          {/* Human Review Screen Preview Dock */}
          <div className="p-6 rounded-xl border border-slate-800 bg-[#0f131c] shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 text-xs font-mono">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white"></span>
                <span className="text-white font-semibold">HSE SPECIALIST GOVERNANCE DOCK</span>
                <span className="text-slate-600">//</span>
                <span className="text-cyan-400">Lead HSE Marcus Vance (#HSE-094)</span>
              </div>
              <span className="text-slate-400">SHA256: 9f8a3c...b02e77 [VERIFIED]</span>
            </div>

            <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-8 p-4 rounded bg-slate-900/80 border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2 font-semibold">
                  Incident Narrative Inspection:
                </div>
                "...Isolation valve V-12 tagged with plastic hazard tape but{' '}
                <span className="bg-rose-950/80 text-rose-300 px-1 border border-rose-800 rounded font-semibold">
                  not mechanically locked with padlock
                </span>
                . HSE Supervisor halted operations immediately (
                <span className="bg-cyan-950/80 text-cyan-300 px-1 border border-cyan-800 rounded">SWA triggered</span>
                )."
              </div>

              <div className="md:col-span-4 p-4 rounded bg-slate-900/80 border border-slate-800 font-mono text-xs space-y-3">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 font-semibold">
                  Human Disposition & Calibration:
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">AI Inferred SIF:</span>
                  <span className="text-rose-400 font-bold">High (87.4%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Human Override:</span>
                  <span className="text-sky-300 font-bold">CONFIRMED (Critical)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Dispatched CAPA:</span>
                  <span className="text-cyan-400 font-bold">CAPA-098 Mandatory Sniff Audit</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs font-mono font-semibold tracking-wide">
              <span className="text-slate-500 mb-2 sm:mb-0">GOVERNANCE PROTOCOL P-77 COMPLIANT</span>
              <button
                onClick={handleEnterPlatform}
                className="px-4 py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all shadow-[0_0_12px_rgba(56,189,248,0.3)] cursor-pointer"
              >
                ACCEPT & COMMIT TO SAFETY LEDGER
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 12: Final CTA */}
      <section className="py-24 relative z-10 border-t border-slate-800/80 bg-gradient-to-b from-[#090d16] to-[#04060a]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-semibold tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
            <span>NEXT-GENERATION INDUSTRIAL SAFETY OS</span>
          </div>

          <h2 className="font-headline text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            TURN SAFETY SIGNALS
            <br />
            <span className="text-gradient-highlight">INTO PREVENTIVE ACTION.</span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-normal">
            Explore PRECURSOR-X and discover how operational safety intelligence moves organizations from reactive incident reporting toward proactive, high-reliability barrier protection.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4">
            <button
              onClick={handleEnterPlatform}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-sm tracking-wide transition-all shadow-[0_0_25px_rgba(56,189,248,0.4)] cursor-pointer"
            >
              <span>ENTER PLATFORM</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={openRegisterModal}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-mono font-semibold tracking-wide text-sm transition-all bg-slate-900/60 cursor-pointer"
            >
              <span>REQUEST ACCESS</span>
            </button>
          </div>

          <div className="text-[11px] font-mono font-semibold tracking-wide text-slate-500 pt-6">
            HIGH-RELIABILITY ARCHITECTURE • ZERO COMPROMISE PRIVACY • SOC-2 TYPE II READY
          </div>
        </div>
      </section>

      {/* Section 13: Footer */}
      <footer className="border-t border-slate-800 bg-[#060910] text-slate-400 text-xs py-14 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            {/* Brand Info */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded border border-cyan-500/40 bg-cyan-950 flex items-center justify-center text-cyan-400">
                  <Shield className="w-3.5 h-3.5" />
                </div>
                <span className="font-mono font-bold tracking-wide text-white text-sm">PRECURSOR-X</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                Operational Safety Intelligence & High-Reliability Precursor Analytics for Energy, Industrial, and Critical Infrastructure.
              </p>
              <div className="pt-2 font-mono font-semibold tracking-wide text-[10px] text-slate-400 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-sky-300"></span>
                <span>SYSTEM ONLINE v4.8</span>
              </div>
            </div>

            {/* Links 1 */}
            <div>
              <div className="font-mono text-white text-xs font-bold mb-3 tracking-wider">PLATFORM</div>
              <ul className="space-y-2 font-sans">
                <li>
                  <button onClick={() => handleCapabilityClick('/dashboard')} className="hover:text-cyan-400 transition-colors cursor-pointer text-left">
                    Executive Dashboard
                  </button>
                </li>
                <li>
                  <button onClick={() => handleCapabilityClick('/report-analyzer')} className="hover:text-cyan-400 transition-colors cursor-pointer text-left">
                    Report Analyzer
                  </button>
                </li>
                <li>
                  <button onClick={() => handleCapabilityClick('/risk-intelligence')} className="hover:text-cyan-400 transition-colors cursor-pointer text-left">
                    Risk Intelligence
                  </button>
                </li>
                <li>
                  <button onClick={() => handleCapabilityClick('/safety-dna')} className="hover:text-cyan-400 transition-colors cursor-pointer text-left">
                    Safety DNA
                  </button>
                </li>
              </ul>
            </div>

            {/* Links 2 */}
            <div>
              <div className="font-mono text-white text-xs font-bold mb-3 tracking-wider">INTELLIGENCE</div>
              <ul className="space-y-2 font-sans">
                <li>
                  <button onClick={() => handleCapabilityClick('/what-changed')} className="hover:text-cyan-400 transition-colors cursor-pointer text-left">
                    Precursor Velocity
                  </button>
                </li>
                <li>
                  <button onClick={() => handleCapabilityClick('/knowledge-graph')} className="hover:text-cyan-400 transition-colors cursor-pointer text-left">
                    Knowledge Graph
                  </button>
                </li>
                <li>
                  <button onClick={() => handleCapabilityClick('/human-review')} className="hover:text-cyan-400 transition-colors cursor-pointer text-left">
                    Human Governance
                  </button>
                </li>
                <li>
                  <button onClick={() => handleCapabilityClick('/interventions')} className="hover:text-cyan-400 transition-colors cursor-pointer text-left">
                    CAPA Dispatch
                  </button>
                </li>
              </ul>
            </div>

            {/* Links 3 */}
            <div>
              <div className="font-mono text-white text-xs font-bold mb-3 tracking-wider">COMPLIANCE</div>
              <ul className="space-y-2 font-sans">
                <li>
                  <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">
                    IOGP Report 459
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">
                    ISO-45001 OH&S
                  </a>
                </li>
                <li>
                  <a href="#human-governance" className="hover:text-cyan-400 transition-colors">
                    Protocol P-77 Ledger
                  </a>
                </li>
                <li>
                  <a href="#risk-telemetry" className="hover:text-cyan-400 transition-colors">
                    Security Standards
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono font-semibold tracking-wide text-slate-500">
            <div>&copy; 2025 PRECURSOR-X Safety Intelligence Platform. All rights reserved.</div>
            <div className="mt-2 sm:mt-0 flex space-x-6">
              <span className="text-cyan-500/80">DEMO ENVIRONMENT • SYNTHETIC DATA</span>
              <a href="#" className="hover:text-slate-300">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-slate-300">
                Terms of Telemetry
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
