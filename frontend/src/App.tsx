
import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { Activity, Database, Server, Cpu, Zap, Radio, Terminal, Box, Play, RefreshCw, CheckCircle2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const socket = io('http://localhost:3001');

interface Log {
  id: string;
  type: string;
  msg: string;
  latency: number;
}

interface Stats {
  uptime: number;
  cacheStats: { hits: number; misses: number; size: number };
  jobsProcessed: number;
  dbQueries: number;
  activeRequests: number;
}

const ArchitectureNode = ({ title, icon: Icon, active, color }: { title: string, icon: any, active: boolean, color: string }) => (
  <motion.div
    animate={{
      boxShadow: active ? `0 0 30px ${color}` : '0 0 0px transparent',
      borderColor: active ? color : 'rgba(255,255,255,0.1)',
      scale: active ? 1.05 : 1
    }}
    transition={{ duration: 0.2 }}
    className={cn(
      "glass-card p-4 rounded-xl flex flex-col items-center justify-center w-32 h-32 border-2",
      active ? "bg-opacity-20" : "bg-opacity-0"
    )}
    style={{ backgroundColor: active ? `${color}20` : 'transparent' }}
  >
    <Icon className={cn("w-8 h-8 mb-2", active ? "text-white" : "text-gray-500")} />
    <span className={cn("text-xs font-bold", active ? "text-white" : "text-gray-400")}>{title}</span>
    {active && <motion.div layoutId="active-indicator" className="mt-2 w-2 h-2 rounded-full bg-white" />}
  </motion.div>
);

export default function App() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    socket.on('connect', () => console.log('Connected to backend'));

    socket.on('stats', (data: Stats) => setStats(data));

    socket.on('log', (log: any) => {
      const newLog = { ...log, id: Math.random().toString(36).substr(2, 9) };
      setLogs(prev => [newLog, ...prev].slice(0, 50));

      // Visualizer Logic
      if (log.type === 'CACHE_HIT' || log.type === 'CACHE_MISS') triggerNode('redis');
      if (log.type === 'DB_SUCCESS') triggerNode('db');
      if (log.type === 'QUEUE_ADD') triggerNode('queue');
    });

    socket.on('job_status', (job) => {
      if (job.status === 'processing') triggerNode('worker');
    });

    return () => {
      socket.off('stats');
      socket.off('log');
    };
  }, []);

  const triggerNode = (node: string) => {
    setActiveNode(node);
    setTimeout(() => setActiveNode(null), 800);
  };

  const simulateSEO = async () => {
    triggerNode('api');
    await axios.post('http://localhost:3001/api/seo-analyze', {
      url: `https://example.com/page-${Math.floor(Math.random() * 1000)}`,
      forceRefresh: Math.random() > 0.7
    });
  };

  const simulateAI = async () => {
    triggerNode('api');
    await axios.post('http://localhost:3001/api/generate-ai', {
      prompt: "Generate a blog post about Scalable APIs"
    });
  };

  const loadTest = () => {
    let count = 0;
    const interval = setInterval(() => {
      simulateSEO();
      if (count++ > 10) clearInterval(interval);
    }, 200);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-8 font-sans overflow-hidden relative">
      <div className="scan-line" />

      {/* Header */}
      <header className="mb-12 flex justify-between items-center relative z-20">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
            Scalable Architecture v1.0
          </h1>
          <p className="text-gray-400 mt-2">High-Throughput API • Redis Caching • Async Queue Workers</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-panel px-4 py-2 rounded-lg flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${stats ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-sm font-mono text-gray-300">{stats ? 'SYSTEM ONLINE' : 'CONNECTING...'}</span>
          </div>
          <div className="glass-panel px-4 py-2 rounded-lg text-sm font-mono text-gray-300">
            UPTIME: {stats ? Math.floor(stats.uptime) : 0}s
          </div>
        </div>
      </header>

      <main className="grid grid-cols-12 gap-8 relative z-20">

        {/* Left Column: Visualizer & Controls */}
        <div className="col-span-12 lg:col-span-7 space-y-8">

          {/* Architecture Visualizer */}
          <div className="glass-panel p-8 rounded-2xl relative overflow-hidden min-h-[400px] flex items-center justify-center">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />

            <div className="relative z-10 flex flex-col gap-16 w-full max-w-2xl">
              <div className="flex justify-center">
                <ArchitectureNode title="API GATEWAY" icon={Server} active={activeNode === 'api'} color="#60a5fa" />
              </div>

              <div className="flex justify-between items-center">
                <div className="flex flex-col items-center gap-2">
                  <div className="h-1 w-24 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full" />
                </div>

                <div className="grid grid-cols-3 gap-8">
                  <ArchitectureNode title="REDIS CACHE" icon={Zap} active={activeNode === 'redis'} color="#fbbf24" />
                  <ArchitectureNode title="POSTGRES DB" icon={Database} active={activeNode === 'db'} color="#34d399" />
                  <ArchitectureNode title="JOB QUEUE" icon={Box} active={activeNode === 'queue'} color="#f472b6" />
                </div>
              </div>

              <div className="flex justify-end pr-10">
                <ArchitectureNode title="AI WORKER" icon={Cpu} active={activeNode === 'worker'} color="#a78bfa" />
              </div>
            </div>

            {/* Connection Lines (SVGs could go here, purely visual) */}
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-4">
            <MetricCard label="Cache Hits" value={stats?.cacheStats.hits || 0} icon={Zap} color="text-yellow-400" />
            <MetricCard label="DB Queries" value={stats?.dbQueries || 0} icon={Database} color="text-green-400" />
            <MetricCard label="Jobs Processed" value={stats?.jobsProcessed || 0} icon={CheckCircle2} color="text-purple-400" />
          </div>

          {/* Controls */}
          <div className="flex gap-4">
            <button onClick={simulateSEO} className="flex-1 glass-card hover:bg-white/5 active:scale-95 transition-all p-4 rounded-xl flex items-center justify-center gap-3 border border-blue-500/30 group">
              <div className="p-2 rounded-lg bg-blue-500/20 group-hover:bg-blue-500/40 transition-colors">
                <Activity className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-left">
                <div className="font-bold text-sm">Simulate SEO Req</div>
                <div className="text-xs text-gray-500">Read-heavy cache test</div>
              </div>
            </button>

            <button onClick={simulateAI} className="flex-1 glass-card hover:bg-white/5 active:scale-95 transition-all p-4 rounded-xl flex items-center justify-center gap-3 border border-purple-500/30 group">
              <div className="p-2 rounded-lg bg-purple-500/20 group-hover:bg-purple-500/40 transition-colors">
                <Cpu className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-left">
                <div className="font-bold text-sm">Queue AI Task</div>
                <div className="text-xs text-gray-500">Async job processing</div>
              </div>
            </button>

            <button onClick={loadTest} className="flex-1 glass-card bg-red-500/10 hover:bg-red-500/20 active:scale-95 transition-all p-4 rounded-xl flex items-center justify-center gap-3 border border-red-500/30 group">
              <div className="p-2 rounded-lg bg-red-500/20 group-hover:bg-red-500/40 transition-colors">
                <Activity className="w-5 h-5 text-red-400" />
              </div>
              <div className="text-left">
                <div className="font-bold text-sm">Peak Load Test</div>
                <div className="text-xs text-gray-500">Burst 10 requests</div>
              </div>
            </button>
          </div>
        </div>

        {/* Right Column: Live Terminal */}
        <div className="col-span-12 lg:col-span-5 h-full min-h-[600px] flex flex-col">
          <div className="glass-panel flex-1 rounded-2xl overflow-hidden flex flex-col border border-white/5 shadow-2xl">
            <div className="bg-black/40 p-4 border-b border-white/5 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-mono text-gray-400">SERVER LOGS</span>
            </div>
            <div className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-2 bg-[#0c0c0e]" ref={logEndRef}>
              <AnimatePresence initial={false}>
                {logs.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex gap-3 items-start border-l-2 border-transparent hover:bg-white/5 p-1 rounded"
                    style={{
                      borderLeftColor: log.type === 'CACHE_HIT' ? '#fbbf24' :
                        log.type === 'DB_SUCCESS' ? '#34d399' :
                          log.type === 'QUEUE_ADD' ? '#f472b6' : '#6b7280'
                    }}
                  >
                    <span className="text-gray-500 shrink-0">
                      {new Date().toLocaleTimeString().split(' ')[0]}
                    </span>
                    <div className="flex-1">
                      <span className={cn(
                        "font-bold mr-2",
                        log.type === 'CACHE_HIT' ? 'text-yellow-400' :
                          log.type === 'DB_SUCCESS' ? 'text-green-400' :
                            log.type === 'QUEUE_ADD' ? 'text-purple-400' :
                              log.type === 'CACHE_MISS' ? 'text-red-400' : 'text-blue-400'
                      )}>{log.type}</span>
                      <span className="text-gray-300">{log.msg}</span>
                    </div>
                    <span className="text-gray-600 shrink-0">{log.latency}ms</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

const MetricCard = ({ label, value, icon: Icon, color }: any) => (
  <div className="glass-card p-4 rounded-xl flex flex-col items-center justify-center border-t border-white/10">
    <Icon className={cn("w-6 h-6 mb-2", color)} />
    <div className="text-2xl font-bold">{value}</div>
    <div className="text-xs text-gray-500 uppercase tracking-wider">{label}</div>
  </div>
);
