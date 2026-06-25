import React, { useState, useEffect } from 'react';
import Starfield from './components/Starfield';
import AgentMonitor from './components/AgentMonitor';
import { SpacePortfolio, SearchHistoryItem, SavedMissionItem } from './types';
import { 
  Rocket, 
  Search, 
  Share2, 
  Download, 
  History, 
  Bookmark, 
  Sparkles, 
  Cpu, 
  Layers, 
  Globe, 
  RefreshCw, 
  Compass, 
  Trash2, 
  TrendingUp, 
  Plus, 
  Check, 
  BookOpen, 
  Terminal, 
  Info,
  Calendar,
  Layers3,
  Award,
  AlertCircle
} from 'lucide-react';

export default function App() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'agent-results' | 'raw-logs'>('agent-results');
  const [portfolio, setPortfolio] = useState<SpacePortfolio | null>(null);
  
  // Stats and state
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [savedMissions, setSavedMissions] = useState<SavedMissionItem[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Example inputs as requested 
  const exampleQueries = [
    { text: "Explain Chandrayaan 3", topic: "Mission" },
    { text: "What is Aditya L1?", topic: "Mission" },
    { text: "Latest Gaganyaan mission updates", topic: "Astronaut" },
    { text: "Explain PSLV in simple language", topic: "Rocket" },
    { text: "How do satellites help farmers?", topic: "Remote Sensing" }
  ];

  // Load history and saved missions from the custom backend (with fallback so it never fails)
  useEffect(() => {
    fetchHistory();
    fetchSavedMissions();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      console.error("Error loading search history", e);
    }
  };

  const fetchSavedMissions = async () => {
    try {
      const res = await fetch('/api/saved-missions');
      if (res.ok) {
        const data = await res.json();
        setSavedMissions(data);
      }
    } catch (e) {
      console.error("Error loading saved missions", e);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    await executePipeline(query);
  };

  const executePipeline = async (searchQuery: string) => {
    setQuery(searchQuery);
    setIsLoading(true);
    setError(null);
    setIsSaved(false);
    
    try {
      const response = await fetch('/api/agents/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query: searchQuery })
      });

      if (!response.ok) {
        throw new Error(`Pipeline execution failed: Server error ${response.status}`);
      }

      const data: SpacePortfolio = await response.json();
      setPortfolio(data);
      
      // Check if current loaded portfolio query is already saved
      checkIsSaved(data.query);

      // Reload search history
      fetchHistory();
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Internal Connection Failure. Unable to contact satellite networks.");
    } finally {
      setIsLoading(false);
    }
  };

  const checkIsSaved = (qTitle: string) => {
    const saved = savedMissions.some(m => m.title.toLowerCase() === qTitle.toLowerCase());
    setIsSaved(saved);
  };

  const handleSaveMission = async () => {
    if (!portfolio) return;
    
    // Check if copy exists
    if (isSaved) {
      showToast("Dossier is already secured in library.");
      return;
    }

    try {
      const response = await fetch('/api/saved-missions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: portfolio.query,
          category: portfolio.topic,
          summary: portfolio.overview
        })
      });

      if (response.ok) {
        setIsSaved(true);
        fetchSavedMissions();
        showToast("✓ Securing current dossier into telemetry library.");
      }
    } catch (err) {
      console.error("Error saving mission blueprint", err);
    }
  };

  const handleDeleteSavedMission = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/saved-missions/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchSavedMissions();
        if (portfolio && savedMissions.find(m => m.id === id)?.title === portfolio.query) {
          setIsSaved(false);
        }
        showToast("Dossier successfully removed from catalog.");
      }
    } catch (err) {
      console.error("Error deleting saved dossier", err);
    }
  };

  const handleClearHistory = async () => {
    try {
      const res = await fetch('/api/history/clear', { method: 'POST' });
      if (res.ok) {
        setHistory([]);
        showToast("Search logs cleared.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleShare = () => {
    if (!portfolio) return;
    // Format descriptive markdown snippet for sharing
    const shareText = `BHARAT ANTARIKSH AI Dossier on: "${portfolio.query}"\n\nOverview:\n${portfolio.overview}\n\nRead more at Indian Space Intelligence Dashboard.`;
    navigator.clipboard.writeText(shareText);
    showToast("✓ Copied full dossier summary to clipboard.");
  };

  const handleDownloadPDF = () => {
    if (!portfolio) return;
    
    // Standard print window approach containing beautiful styled resume layout to export perfect vector PDF
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast("Popup blocked! Enable popups to export printable dossier.");
      return;
    }

    const timelineHtml = portfolio.timeline.map(t => `
      <div style="margin-bottom: 12px; padding-left: 12px; border-left: 2px solid #D4AF37;">
        <strong style="color: #D4AF37;">${t.date}</strong> - <strong>${t.title}</strong>
        <p style="margin: 4px 0 0 0; color: #444; font-size: 13px;">${t.desc}</p>
      </div>
    `).join('');

    const factsHtml = portfolio.keyFacts.map(f => `
      <div style="background: #fdfaf2; border: 1px solid #f0e2cc; padding: 10px; border-radius: 4px;">
        <div style="font-size: 11px; color: #887250; text-transform: uppercase;">${f.label}</div>
        <div style="font-size: 15px; font-weight: bold; color: #111;">${f.value}</div>
      </div>
    `).join('');

    const milestonesHtml = portfolio.achievements.map(a => `
      <li style="margin-bottom: 8px;">${a}</li>
    `).join('');

    const jargonHtml = portfolio.jargonBuster.map(j => `
      <div style="margin-bottom: 10px;">
        <strong style="color: #c5a047;">${j.term}</strong>: <span style="font-size:13px; color:#555;">${j.explanation}</span>
      </div>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>BHARAT ANTARIKSH AI - ${portfolio.query}</title>
        <style>
          body {
            font-family: 'Georgia', serif;
            color: #111;
            line-height: 1.6;
            max-width: 800px;
            margin: 40px auto;
            padding: 20px;
            background: #fff;
          }
          h1, h2, h3 {
            font-family: 'Times New Roman', serif;
            color: #111;
            margin-bottom: 8px;
          }
          .header {
            text-align: center;
            border-bottom: 3px double #D4AF37;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .title {
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 2px;
            margin: 0;
            color: #111;
          }
          .subtitle {
            font-size: 14px;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: #888;
            margin: 5px 0 0 0;
          }
          .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
          }
          .section-title {
            font-size: 18px;
            border-bottom: 1px solid #e5d5be;
            padding-bottom: 4px;
            color: #8f6d23;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-top: 0;
          }
          .grid {
            display: grid;
            grid-template-cols: 1fr 1fr;
            gap: 15px;
            margin-top: 15px;
          }
          .footer {
            margin-top: 50px;
            border-top: 1px solid #e1e1e1;
            padding-top: 15px;
            text-align: center;
            font-size: 12px;
            color: #999;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">BHARAT ANTARIKSH AI</div>
          <div class="subtitle">Space Intelligence Dossier</div>
          <div style="font-size: 12px; margin-top: 10px; color: #555;">QUERY: "${portfolio.query.toUpperCase()}" | CLASSIFICATION: ${portfolio.topic.toUpperCase()}</div>
        </div>

        <div class="section">
          <h2 class="section-title">I. Executive Overview</h2>
          <p>${portfolio.overview}</p>
        </div>

        <div class="section">
          <h2 class="section-title">II. Simple Explanation (ELI12)</h2>
          <p><em>${portfolio.eli12}</em></p>
        </div>

        <div class="section">
          <h2 class="section-title">III. Space Specifications & Jargon</h2>
          <div>
            <strong>Technical Details:</strong>
            <p>${portfolio.technical}</p>
          </div>
          <div style="margin-top: 15px;">
            <strong>Term Glossary</strong>
            <div style="margin-top: 8px;">${jargonHtml}</div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">IV. Impact & National Development</h2>
          <p><strong>Real World Importance:</strong> ${portfolio.importance}</p>
          <p><strong>How it Helps Bharat:</strong> ${portfolio.helpsBharat}</p>
          <p><strong>Future Scope & Milestones:</strong> ${portfolio.futureScope}</p>
        </div>

        <div class="section">
          <h2 class="section-title">V. Metric Attributes Matrix</h2>
          <div class="grid">${factsHtml}</div>
        </div>

        <div class="section">
          <h2 class="section-title">VI. Dynamic Timeline</h2>
          <div>${timelineHtml}</div>
        </div>

        <div class="section">
          <h2 class="section-title">VII. Key Achievements</h2>
          <ul>${milestonesHtml}</ul>
        </div>

        <div class="footer">
          BHARAT ANTARIKSH AI &bull; CONFIDENTIAL AEROSPACE INTEL REPORT &bull; GENERATED ON ${new Date().toLocaleDateString()}
        </div>
        
        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] font-sans relative flex flex-col antialiased selection:bg-gold-accent selection:text-black">
      {/* Visual background layers */}
      <Starfield />

      {/* Header Bar */}
      <header className="sticky top-0 z-50 bg-[#050505]/95 backdrop-blur-md border-b border-gold-accent/20 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-[#101010] border border-gold-soft flex items-center justify-center text-gold-accent shadow-[0_0_15px_rgba(212,175,55,0.2)]">
              <Rocket className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] tracking-[0.3em] text-gold-soft uppercase font-serif font-bold">
                  GO DELTA CLASSIFIED
                </span>
                <span className="text-[8px] tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1 font-mono rounded">
                  LIVE SECURED
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-serif font-extrabold tracking-[0.2em] text-[#F5F5F5] text-glow-gold">
                BHARAT <span className="text-gold-accent">ANTARIKSH</span> AI
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-400 border border-zinc-800 px-3 py-1 bg-space-gray rounded">
              UTC: <span className="text-gold-accent font-bold">2026-06-17 00:44</span>
            </span>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" title="All agents configured successfully" />
          </div>
        </div>
      </header>

      {/* Main dashboard container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 z-10">

        {/* Sidebar / Left Control Center (Grid: 4 cols on large) */}
        <section className="col-span-1 lg:col-span-4 space-y-6">
          
          {/* Dashboard Mission Controller Title Card */}
          <div className="glass-panel p-5 rounded-lg border border-gold-accent/15 bg-space-card">
            <div className="flex items-center gap-2 text-gold-accent font-serif tracking-widest text-xs uppercase mb-3">
              <Compass className="w-4 h-4" />
              <span>ISRO MISSION CONTROLLER</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              Enter aerospace payloads, dynamic launch systems, orbital parameters, or technology platforms to request parallel telemetry parsing.
            </p>
            
            {/* Quick launch suggestions requested */}
            <div className="space-y-2">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">
                EXEMPLARY FLIGHT INQUIRIES:
              </div>
              <div className="flex flex-col gap-2">
                {exampleQueries.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => executePipeline(item.text)}
                    disabled={isLoading}
                    className="w-full text-left text-xs bg-[#101010] hover:bg-gold-accent/5 hover:border-gold-accent/40 text-zinc-300 hover:text-[#f5f5f5] p-2 rounded.5 border border-zinc-850 hover:border-gold-soft/30 transition-all flex items-center justify-between group"
                  >
                    <span className="truncate pr-2">{item.text}</span>
                    <span className="text-[9px] text-zinc-500 font-mono tracking-tighter bg-[#090909] px-2 py-0.5 rounded border border-zinc-800 group-hover:text-gold-accent">
                      {item.topic}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Realtime Agent Status Stream */}
          <AgentMonitor logs={portfolio?.logs || []} isLoading={isLoading} />

          {/* Library of Secured Mission Dossiers (Custom bookmarks feature requested) */}
          <div className="glass-panel p-4 rounded-lg bg-space-card border border-gold-accent/15">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-900">
              <div className="flex items-center gap-2 text-xs font-serif text-gold-accent tracking-widest uppercase">
                <Bookmark className="w-3.5 h-3.5" />
                <span>SAVED BLUEPRINTS ({savedMissions.length})</span>
              </div>
            </div>
            
            {savedMissions.length === 0 ? (
              <p className="text-[11px] text-zinc-500 text-center font-mono py-4">
                No dossiers bookmarked yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {savedMissions.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => executePipeline(item.title)}
                    className="p-2 rounded bg-space-gray hover:bg-gold-accent/5 border border-zinc-800 hover:border-gold-accent/30 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-serif font-bold text-zinc-200 truncate">{item.title}</div>
                      <div className="text-[9px] text-zinc-500 font-mono tracking-wide">{item.category}</div>
                    </div>
                    <button 
                      onClick={(e) => handleDeleteSavedMission(item.id, e)}
                      className="text-zinc-600 hover:text-red-400 p-1"
                      title="Delete saved dossier"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* History Panel (Requested search history option with clear function) */}
          <div className="glass-panel p-4 rounded-lg bg-space-card border border-gold-accent/15">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-serif text-gold-accent tracking-widest uppercase">
                <History className="w-3.5 h-3.5" />
                <span>FLIGHT LOG HISTORY</span>
              </div>
              {history.length > 0 && (
                <button 
                  onClick={handleClearHistory} 
                  className="text-[9px] text-zinc-500 hover:text-[#F5F5F5] uppercase tracking-wide underline font-mono cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>
            
            {history.length === 0 ? (
              <p className="text-[11px] text-zinc-500 text-center font-mono py-4">
                History is empty.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                {history.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    onClick={() => executePipeline(item.query)}
                    className="w-full text-left p-1.5 rounded text-xs text-zinc-400 hover:text-gold-accent hover:bg-space-gray transition-colors border border-transparent hover:border-zinc-800 flex justify-between items-center group font-mono"
                  >
                    <span className="truncate pr-2"># {item.query}</span>
                    <span className="text-[8px] text-zinc-600 group-hover:text-gold-soft shrink-0">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

        </section>

        {/* Intelligence Board & Responses (Grid: 8 cols on large) */}
        <section className="col-span-1 lg:col-span-8 space-y-6">

          {/* Toast Notification HUD */}
          {toastMessage && (
            <div className="fixed bottom-6 right-6 z-50 bg-[#151515] border-2 border-gold-accent text-[#F5F5F5] py-2.5 px-4 rounded shadow-[0_0_20px_rgba(212,175,55,0.3)] flex items-center gap-2 text-xs font-mono tracking-wide animate-bounce">
              <Sparkles className="w-4 h-4 text-gold-accent" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Search Query Command Terminal Card */}
          <div className="glass-panel p-6 rounded-lg bg-space-card border-2 border-gold-accent/20 relative overflow-hidden backdrop-blur-md">
            {/* Visual glow backdrop for command line */}
            <div className="absolute top-0 right-0 w-48 h-12 bg-gold-accent/5 blur-2xl rounded-full" />
            
            <form onSubmit={handleSearchSubmit} className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Terminal className="text-gold-accent w-4 h-4" />
                <span className="text-xs font-mono tracking-widest text-gold-accent uppercase">
                  ENTER FLIGHT TELEMETRY QUERY COMMAND
                </span>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask anything about ISRO, Chandrayaan, Gaganyaan, satellites, rockets, remote sensing and more..."
                  disabled={isLoading}
                  className="w-full bg-[#0a0a0a] text-[#F5F5F5] placeholder-zinc-500 border border-gold-accent/20 hover:border-gold-accent/50 focus:border-gold-accent rounded px-4 py-3.5 pl-11 text-sm md:text-base focus:outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                />
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                  <Search className="w-5 h-5" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between pt-1">
                <div className="text-[10px] text-zinc-500 font-mono text-center sm:text-left">
                  ⚡ AGENT ROUTING: QUERY ANALYZER → PARALLEL EXECUTORS → DOCK PILE AGENT
                </div>
                
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:w-auto bg-gradient-to-r from-gold-accent to-gold-soft hover:from-gold-soft hover:to-gold-accent text-space-black font-serif font-bold tracking-widest text-xs uppercase px-8 py-3 rounded border border-gold-accent hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>COORDINATING AGENTS...</span>
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4.5 h-4.5" />
                      <span>SECURE LAUNCH</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Loading Stage indicator */}
          {isLoading && (
            <div className="glass-panel p-8 rounded-lg text-center space-y-5 flex flex-col items-center justify-center border border-gold-accent/20 bg-space-card">
              <div className="relative">
                {/* Simulated rotating spacecraft orbits */}
                <div className="w-20 h-20 rounded-full border-2 border-gold-accent/10 border-t-gold-accent animate-spin" />
                <div className="absolute inset-0 w-20 h-20 rounded-full border-2 border-emerald-500/10 border-b-emerald-400 rotate-45 animate-spin" style={{ animationDuration: '3s' }} />
                <Rocket className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-gold-accent animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-lg tracking-widest text-[#F5F5F5] uppercase">
                  CONSTRUCTING AEROSPACE DOSSIER
                </h3>
                <p className="text-zinc-500 text-xs font-mono max-w-md mx-auto">
                  Gemini Agent is executing <span className="text-gold-accent">search grounding APIs</span> to retrieve specifications databases, news indexes, and education analogs simultaneously. Please hold transmission...
                </p>
              </div>
            </div>
          )}

          {/* Connection Error Notification */}
          {error && (
            <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-serif font-bold text-red-200 text-sm">TELEMETRY DEGRADED</h4>
                <p className="text-red-300 text-xs mt-1 leading-relaxed">{error}</p>
                <button 
                  onClick={() => executePipeline(query)}
                  className="mt-2 text-[10px] uppercase font-mono bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-1 rounded border border-red-500/20"
                >
                  RETRY SEQUENCE
                </button>
              </div>
            </div>
          )}

          {/* Space Portfolio Results Output */}
          {portfolio && !isLoading && (
            <div className="space-y-6">

              {/* Dossier Banner metadata header */}
              <div className="glass-panel p-4 rounded-lg bg-space-card border border-gold-soft/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    AEROSPACE CLASSIFIED INTEL SHEET
                  </div>
                  <h2 className="text-xl md:text-2xl font-serif font-bold tracking-tight text-[#F5F5F5]">
                    {portfolio.query}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs">
                    <span className="font-mono text-gold-accent tracking-widest uppercase">
                      [{portfolio.topic}]
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                    <span className="text-zinc-500 font-mono">
                      Grounded via Live Search Telemetry
                    </span>
                  </div>
                </div>

                {/* Print and Save actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleSaveMission}
                    className={`px-3 py-1.5 rounded text-xs font-serif font-medium uppercase tracking-wider flex items-center gap-1.5 transition-all outline-none border ${isSaved ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' : 'bg-[#101010] border-gold-accent/20 hover:border-gold-accent text-gold-accent'}`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaved ? "Blueprint Secured" : "SECURE BLUEPRINT"}</span>
                  </button>

                  <button
                    onClick={handleShare}
                    className="px-3 py-1.5 rounded text-xs font-serif font-medium bg-[#101010] border border-gold-accent/20 hover:border-gold-accent text-gold-accent uppercase tracking-wider flex items-center gap-1.5 transition-all outline-none"
                    title="Copy full dossier to clipboard"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>SHARE</span>
                  </button>

                  <button
                    onClick={handleDownloadPDF}
                    className="px-3 py-1.5 rounded text-xs font-serif font-medium bg-gold-accent/10 border border-gold-accent text-gold-soft hover:bg-gold-accent hover:text-space-black uppercase tracking-wider flex items-center gap-1.5 transition-all outline-none"
                    title="Export styled print resume dossier PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF EXPORT</span>
                  </button>
                </div>
              </div>

              {/* Grid Layout containing beautifully grouped Dossier Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Overview Card (Double spanned on big screen if needed, let's keep it robust) */}
                <div className="md:col-span-2 glass-panel p-6 rounded-lg bg-space-card border-l-4 border-l-gold-accent border border-gold-accent/10 space-y-3 shadow-md">
                  <div className="flex items-center gap-2 text-gold-accent">
                    <Layers3 className="w-5 h-5" />
                    <h3 className="font-serif text-sm tracking-widest uppercase font-bold text-glow-gold">
                      I. MISSION OVERVIEW & EXECUTIVE BRIEF
                    </h3>
                  </div>
                  <p className="text-zinc-205 leading-relaxed font-sans text-sm md:text-base selection:bg-gold-accent selection:text-black">
                    {portfolio.overview}
                  </p>
                </div>

                {/* ELI12 Card (Section 1: Explain Like I Am 12) */}
                <div className="glass-panel p-5 rounded-lg bg-space-card border border-gold-accent/10 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-gold-accent">
                      <BookOpen className="w-4.5 h-4.5 text-lime-400" />
                      <h3 className="font-serif text-xs tracking-widest uppercase font-bold">
                        II. EXPLAIN LIKE I'M 12 (SIMPLE LANGUAGE)
                      </h3>
                    </div>
                    <p className="text-zinc-300 leading-relaxed font-serif italic text-xs md:text-sm pt-1">
                      "{portfolio.eli12}"
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-zinc-900 text-[10px] text-zinc-500 font-mono flex items-center gap-2">
                    <Info className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                    <span>Simplified via Analogical Translation Node</span>
                  </div>
                </div>

                {/* Technical Specifications (Section 2: Technical Explanation) */}
                <div className="glass-panel p-5 rounded-lg bg-space-card border border-gold-accent/10 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-gold-accent">
                      <Cpu className="w-4.5 h-4.5 text-amber-500" />
                      <h3 className="font-serif text-xs tracking-widest uppercase font-bold">
                        III. TECHNICAL SPECIFICATIONS MATRIX
                      </h3>
                    </div>
                    <p className="text-zinc-300 leading-relaxed font-mono text-[11px] md:text-xs pt-1 select-all whitespace-pre-wrap">
                      {portfolio.technical}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-zinc-900 text-[10px] text-zinc-500 font-mono">
                    SECURITY STATUS: DECLASSIFIED TELEMETRY
                  </div>
                </div>

                {/* Real World Importance Card (Section 3: Real World Importance) */}
                <div className="glass-panel p-5 rounded-lg bg-space-card border border-gold-accent/10 block">
                  <div className="flex items-center gap-2 text-gold-accent mb-3">
                    <Globe className="w-4.5 h-4.5 text-blue-400" />
                    <h3 className="font-serif text-xs tracking-widest uppercase font-bold">
                      IV. BROAD SPACE SCIENCE IMPORTANCE
                    </h3>
                  </div>
                  <p className="text-zinc-300 leading-relaxed text-xs md:text-sm">
                    {portfolio.importance}
                  </p>
                </div>

                {/* How it helps Bharat Card (Section 4: How It Helps Bharat) */}
                <div className="glass-panel p-5 rounded-lg bg-[#0e0e0d] border border-gold-soft/30 block relative overflow-hidden">
                  <div className="absolute -top-12 -right-12 w-24 h-24 bg-gold-accent/5 rounded-full blur-xl" />
                  <div className="flex items-center gap-2 text-gold-accent mb-3">
                    <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                    <h3 className="font-serif text-xs tracking-widest uppercase font-extrabold text-[#f5f5f5]">
                      V. DUAL-USE BENEFITS TO BHARAT (INDIA)
                    </h3>
                  </div>
                  <p className="text-zinc-200 leading-relaxed text-xs md:text-sm">
                    {portfolio.helpsBharat}
                  </p>
                </div>

                {/* Future Roadmap / success plans (Section 5: Future Scope) */}
                <div className="glass-panel p-5 rounded-lg bg-space-card border border-gold-accent/10 md:col-span-2 block">
                  <div className="flex items-center gap-2 text-gold-accent mb-3">
                    <TrendingUp className="w-4.5 h-4.5 text-pink-400" />
                    <h3 className="font-serif text-xs tracking-widest uppercase font-bold">
                      VI. FUTURE SPACE HORIZONS & successor payloads
                    </h3>
                  </div>
                  <p className="text-zinc-300 leading-relaxed text-xs md:text-sm font-sans">
                    {portfolio.futureScope}
                  </p>
                </div>

                {/* Timeline display Card */}
                <div className="glass-panel p-5 rounded-lg bg-space-card border border-gold-accent/10 md:col-span-2 space-y-3">
                  <div className="flex items-center gap-2 text-gold-accent mb-2">
                    <Calendar className="w-4.5 h-4.5" />
                    <h3 className="font-serif text-xs tracking-widest uppercase font-bold text-glow-gold">
                      FLIGHT HISTORY & CHRONOLOGICAL STRATEGIC TIMELINE
                    </h3>
                  </div>

                  {portfolio.timeline.length === 0 ? (
                    <p className="text-zinc-500 font-mono text-xs py-2">
                      No chronicled milestones retrieved for current payload orbit.
                    </p>
                  ) : (
                    <div className="relative border-l-2 border-gold-accent/20 pl-4 py-1 space-y-4">
                      {portfolio.timeline.map((item, idx) => (
                        <div key={idx} className="relative group">
                          {/* Dot accent on timeline */}
                          <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-gold-accent group-hover:bg-glow-gold border border-space-black transition-colors" />
                          <div>
                            <span className="text-[10px] font-mono font-bold text-gold-accent bg-gold-accent/5 px-2 py-0.5 rounded">
                              {item.date}
                            </span>
                            <h4 className="font-serif font-bold text-xs text-zinc-100 mt-1">
                              {item.title}
                            </h4>
                            <p className="text-[11px] text-zinc-400 mt-0.5">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Key Facts list */}
                <div className="glass-panel p-5 rounded-lg bg-space-card border border-gold-accent/10 space-y-3">
                  <div className="flex items-center gap-2 text-gold-accent">
                    <Award className="w-4.5 h-4.5" />
                    <h3 className="font-serif text-xs tracking-widest uppercase font-bold">
                      ASTRONOMICAL KEY FACTS MATRIX
                    </h3>
                  </div>

                  {portfolio.keyFacts.length === 0 ? (
                    <div className="grid grid-cols-2 gap-2 text-center text-xs text-zinc-500 py-3 font-mono">
                      No scalar telemetry models configured.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      {portfolio.keyFacts.map((fact, idx) => (
                        <div key={idx} className="p-2.5 rounded bg-[#101010] border border-zinc-800">
                          <div className="text-[9px] text-zinc-500 font-mono uppercase tracking-tight truncate">
                            {fact.label}
                          </div>
                          <div className="text-sm font-serif font-bold text-gold-soft mt-0.5 truncate select-all">
                            {fact.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Jargon buster glossary mapping */}
                <div className="glass-panel p-5 rounded-lg bg-space-card border border-gold-accent/10 space-y-3">
                  <div className="flex items-center gap-2 text-gold-accent">
                    <BookOpen className="w-4.5 h-4.5" />
                    <h3 className="font-serif text-xs tracking-widest uppercase font-bold">
                      AEROSPACE JARGON BUSTER GLOSSARY
                    </h3>
                  </div>

                  {portfolio.jargonBuster.length === 0 ? (
                    <p className="text-zinc-500 font-mono text-[11px] py-2">
                      Glossary references unrequired for generic language query.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                      {portfolio.jargonBuster.map((item, idx) => (
                        <div key={idx} className="p-2 rounded bg-[#090909] border border-zinc-850">
                          <strong className="text-xs text-gold-soft font-mono">
                            {item.term}
                          </strong>
                          <p className="text-[11px] text-zinc-400 mt-0.5">
                            {item.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* News & Active Broadcasts */}
                <div className="glass-panel p-5 rounded-lg bg-space-card border border-gold-accent/10 md:col-span-2 space-y-2">
                  <div className="flex items-center gap-2 text-gold-accent mb-2">
                    <Globe className="w-4.5 h-4.5" />
                    <h3 className="font-serif text-xs tracking-widest uppercase font-bold">
                      VII. LATEST REALTIME SPACE PRESS FEEDS
                    </h3>
                  </div>

                  {portfolio.news.length === 0 ? (
                    <p className="text-zinc-500 font-mono text-[11px] py-4 text-center">
                      No active press breakouts found for current epoch.
                    </p>
                  ) : (
                    <div className="space-y-3 pt-1">
                      {portfolio.news.map((item, idx) => (
                        <div key={idx} className="p-3 rounded bg-space-gray border border-zinc-850 hover:border-gold-accent/20 transition-all">
                          <div className="flex items-center justify-between text-[10px] font-mono text-gold-soft mb-1">
                            <span>{item.source}</span>
                            <span>NEWS REPORT</span>
                          </div>
                          <h4 className="text-xs font-serif font-bold text-zinc-100 select-all">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-zinc-400 mt-1">
                            {item.snippet}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Spacecraft Core Achievements */}
                <div className="glass-panel p-5 rounded-lg bg-[#0e0e0d] border border-gold-accent/15 md:col-span-2 space-y-3">
                  <div className="flex items-center gap-2 text-gold-accent">
                    <Award className="w-5 h-5 text-glow-gold" />
                    <h3 className="font-serif text-xs tracking-widest uppercase font-bold">
                      VIII. CRITICAL MISSION ACHIEVEMENTS LIST
                    </h3>
                  </div>
                  
                  {portfolio.achievements.length === 0 ? (
                    <p className="text-zinc-500 font-mono text-xs">
                      Achievements log unavailable.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-xs text-zinc-300 pl-4 list-decimal marker:text-gold-accent select-all">
                      {portfolio.achievements.map((item, idx) => (
                        <li key={idx} className="leading-relaxed pl-1">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* Earth Ambient Graphic when no query has been run yet */}
          {!portfolio && !isLoading && (
            <div className="glass-panel py-16 px-6 rounded-lg text-center space-y-6 flex flex-col items-center justify-center border border-gold-accent/15 bg-space-card relative overflow-hidden min-h-[420px]">
              
              {/* Luxury Watch Face & Space Observatory inspired Planet graphic */}
              <div className="relative w-48 h-48 rounded-full border border-gold-accent/20 flex items-center justify-center shadow-[0_0_50px_rgba(212,175,55,0.05)]">
                
                {/* Radial rings */}
                <div className="absolute inset-2 rounded-full border border-dashed border-gold-soft/10 rotate-45" />
                <div className="absolute inset-4 rounded-full border border-zinc-900 border-t-gold-accent/30 animate-spin" style={{ animationDuration: '20s' }} />
                <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-[#020512] via-[#051535] to-[#122c54] overflow-hidden flex items-center justify-center shadow-inner">
                  {/* Glowing Earth continents simulation */}
                  <div className="w-24 h-24 bg-emerald-500/10 rounded-full blur-md absolute top-1/2 left-1/4" />
                  <div className="w-12 h-12 bg-blue-300/25 rounded-full blur-lg absolute bottom-[20%] right-[10%]" />
                  <div className="w-16 h-16 bg-amber-400/5 rounded-full blur px-1 absolute top-[20%] right-8 text-[4px] font-serif text-gold-accent text-center leading-none">
                    BHARAT SPACE<br/>ORBITS
                  </div>
                </div>
                
                {/* Orbital telemetry indicator lines */}
                <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-gradient-to-b from-gold-accent/30 via-transparent to-gold-accent/30" />
                <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-gradient-to-r from-gold-accent/30 via-transparent to-gold-accent/30" />
              </div>

              <div className="space-y-2 max-w-lg relative z-15">
                <span className="text-[10px] tracking-[0.4em] text-gold-accent uppercase font-serif font-bold">
                  SECURE RESEARCH PLATFORM
                </span>
                <h3 className="font-serif text-xl md:text-2xl tracking-[0.1em] text-[#F5F5F5] font-extrabold uppercase text-glow-gold">
                  READY FOR LAUNCH SEQUENCE
                </h3>
                <p className="text-zinc-400 text-xs md:text-sm leading-relaxed font-sans max-w-md mx-auto">
                  Type an ISRO program, payload configuration, satellite name, or rocketry system above. Antariksh multi-agents will synchronize, execute live search validations, compile glossary logs, and return a comprehensive aerospace intelligence dossier.
                </p>
              </div>
            </div>
          )}

        </section>

      </main>

      {/* Footer Block */}
      <footer className="border-t border-zinc-900 bg-space-black px-4 md:px-8 py-6 z-10 text-center space-y-2">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-zinc-500 gap-3">
          <div>
            BHARAT ANTARIKSH AI &bull; ISRO INTELLIGENCE PORTFOLIO
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gold-accent/80 hover:underline cursor-pointer">AGENTIC WORKFLOW WORKSPACE</span>
            <span>&bull;</span>
            <span>POWERED BY GEMINI 2.5 FLASH</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
