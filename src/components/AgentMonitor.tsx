import React from 'react';
import { AgentLog } from '../types';
import { Shield, Sparkles, Database, Globe, Lightbulb, TrendingUp, Cpu, Award } from 'lucide-react';

interface AgentMonitorProps {
  logs: AgentLog[];
  isLoading: boolean;
  currentStep?: string;
}

export default function AgentMonitor({ logs, isLoading, currentStep }: AgentMonitorProps) {
  // Map icons to agents
  const getAgentIcon = (agent: string) => {
    switch (agent.toLowerCase()) {
      case 'query analyzer agent':
        return <Shield className="w-4 h-4 text-emerald-400" />;
      case 'isro data agent':
        return <Database className="w-4 h-4 text-amber-500" />;
      case 'space news agent':
        return <Globe className="w-4 h-4 text-blue-400" />;
      case 'education agent':
        return <Lightbulb className="w-4 h-4 text-lime-400" />;
      case 'visualization agent':
        return <TrendingUp className="w-4 h-4 text-pink-400" />;
      case 'summary agent':
        return <Award className="w-4 h-4 text-yellow-500" />;
      default:
        return <Cpu className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: 'running' | 'completed' | 'failed') => {
    switch (status) {
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-mono bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            RUNNING
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            ✓ COMPLETED
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-mono bg-red-500/10 text-red-400 border border-red-500/30">
            ✗ FAILED
          </span>
        );
    }
  };

  return (
    <div className="glass-panel rounded-lg overflow-hidden border border-gold-accent/20 bg-space-card">
      <div className="px-4 py-3 bg-[#0a0a0a] border-b border-gold-accent/15 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-gold-accent animate-pulse" />
          <h3 className="font-serif text-xs md:text-sm tracking-widest text-gold-accent uppercase">
            AGENT TELEMETRY MONITOR
          </h3>
        </div>
        <div className="text-[10px] font-mono text-zinc-500">
          NODE ID: ANTARIKSH-L5
        </div>
      </div>
      
      <div className="p-4 space-y-3 max-h-[350px] overflow-y-auto">
        {logs.length === 0 && !isLoading ? (
          <div className="text-center py-6 text-zinc-500 text-xs font-mono">
            SYS STATUS: IDLE. Ready for user flight questions...
          </div>
        ) : (
          <div className="space-y-3">
            {/* Visual multi-agent workflow chain */}
            <div className="grid grid-cols-7 gap-1 pb-3 border-b border-zinc-800 text-[10px] text-center font-mono">
              <div className={`p-1 rounded border ${logs.some(l => l.agent.includes('Analyzer') && l.status === 'completed') ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' : logs.some(l => l.agent.includes('Analyzer')) ? 'bg-amber-950/20 border-amber-500/30 text-amber-400' : 'bg-transparent border-zinc-800 text-zinc-600'}`}>
                ANLZ
              </div>
              <div className="flex items-center justify-center text-zinc-600">→</div>
              <div className="col-span-3 grid grid-cols-1 gap-1">
                <div className="flex items-center justify-center gap-2 border border-zinc-800 rounded p-1 text-[9px] text-zinc-400">
                  <span className={logs.some(l => l.agent.includes('ISRO') && l.status === 'completed') ? 'text-emerald-400' : 'text-zinc-600'}>DATA</span>
                  <span className={logs.some(l => l.agent.includes('News') && l.status === 'completed') ? 'text-emerald-400' : 'text-zinc-600'}>NEWS</span>
                  <span className={logs.some(l => l.agent.includes('Education') && l.status === 'completed') ? 'text-emerald-400' : 'text-zinc-600'}>ED</span>
                  <span className={logs.some(l => l.agent.includes('Visualization') && l.status === 'completed') ? 'text-emerald-400' : 'text-zinc-600'}>VIZ</span>
                </div>
              </div>
              <div className="flex items-center justify-center text-zinc-600">→</div>
              <div className={`p-1 rounded border ${logs.some(l => l.agent.includes('Summary') && l.status === 'completed') ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' : logs.some(l => l.agent.includes('Summary')) ? 'bg-amber-950/20 border-amber-500/30 text-amber-400' : 'bg-transparent border-zinc-800 text-zinc-600'}`}>
                SUMM
              </div>
            </div>

            {/* Logs render */}
            {logs.map((log, idx) => (
              <div 
                key={idx} 
                className="p-2 rounded bg-space-gray/80 border border-zinc-800/60 hover:border-gold-accent/20 transition-all text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                  <div className="flex items-center gap-2">
                    {getAgentIcon(log.agent)}
                    <span className="font-serif font-bold tracking-wide text-[#f5f5f5]">
                      {log.agent}
                    </span>
                  </div>
                  <div>
                    {getStatusBadge(log.status)}
                  </div>
                </div>
                <p className="text-zinc-400 font-sans leading-relaxed text-[11px] select-all">
                  {log.message}
                </p>
                {log.toolCall && (
                  <div className="mt-1 text-[10px] text-gold-soft font-mono bg-gold-accent/5 px-2 py-0.5 rounded inline-block">
                    ⚡ Tool Executed: <span className="underline">{log.toolCall}</span>
                  </div>
                )}
                <div className="text-[9px] text-zinc-600 font-mono text-right mt-1">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}

            {isLoading && !logs.some(l => l.status === 'running') && (
              <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono py-2 justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-gold-accent animate-ping" />
                <span>Simulating sequence telemetry pipeline...</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="px-4 py-2 bg-[#090909] border-t border-zinc-800 flex justify-between items-center text-[10px] font-mono text-zinc-500">
        <div>COORDINATION: 2.5 FLASH</div>
        <div>MODEL API OK</div>
      </div>
    </div>
  );
}
