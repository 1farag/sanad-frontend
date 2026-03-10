"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Plus, LayoutDashboard, BrainCircuit, Activity, FileText, Settings, Search, Bell } from "lucide-react";
import { useState, useEffect } from "react";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CreateProjectModal } from "@/components/CreateProjectModal";
import { io } from "socket.io-client";

const API_URL = "https://reduction-apr-peak-technical.trycloudflare.com";

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isConnected, setIsConnected] = useState(false);

  // Initial Fetch
  useEffect(() => {
    fetch(`${API_URL}/api/projects`)
      .then(res => res.json())
      .then(data => {
        setProjects(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);

  // WebSocket Connection
  useEffect(() => {
    const socket = io(API_URL, { transports: ['websocket', 'polling'] });

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    // Listen for new projects being created
    socket.on('project_created', (newProject) => {
      setProjects((prev) => [newProject, ...prev]);
    });

    // Listen for AI analysis completion
    socket.on('project_updated', (updatedProject) => {
      setProjects((prev) => 
        prev.map(p => p.id === updatedProject.id ? updatedProject : p)
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCreateProject = async (data: any) => {
    setIsSubmitting(true);
    try {
      await fetch(`${API_URL}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      setIsModalOpen(false);
      // We don't need to fetchProjects() here because the WebSocket 'project_created' event will handle the UI update!
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <motion.aside 
        initial={{ x: -250 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-64 bg-surface border-r border-surface-hover p-6 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center gap-3 mb-10 cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center shadow-lg shadow-accent-500/20">
              <BrainCircuit className="text-white w-6 h-6" />
            </div>
            <div>
               <h1 className="text-xl font-bold tracking-tight text-white leading-none">SANAD</h1>
               <span className="text-[10px] text-accent-500 font-medium tracking-widest uppercase">AI Operating System</span>
            </div>
          </div>

          <nav className="space-y-1">
            <NavItem icon={<LayoutDashboard size={18}/>} label="Dashboard" active={activeTab === "Dashboard"} onClick={() => setActiveTab("Dashboard")} />
            <NavItem icon={<Activity size={18}/>} label="Pulse Score" active={activeTab === "Pulse Score"} onClick={() => setActiveTab("Pulse Score")} />
            <NavItem icon={<FileText size={18}/>} label="Smart Contracts" active={activeTab === "Smart Contracts"} onClick={() => setActiveTab("Smart Contracts")} />
          </nav>
        </div>
        
        <div>
           <nav className="space-y-1 mb-6">
              <NavItem icon={<Settings size={18}/>} label="Settings" active={activeTab === "Settings"} onClick={() => setActiveTab("Settings")} />
           </nav>
           <div className="text-xs text-text-secondary flex items-center justify-between">
             <span>System Status</span>
             <span className="flex items-center gap-1.5">
               <span className="relative flex h-2 w-2">
                 {isConnected && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>}
                 <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-accent-500' : 'bg-red-500'}`}></span>
               </span>
               {isConnected ? 'Online (WS)' : 'Disconnected'}
             </span>
           </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 border-b border-surface flex items-center justify-between px-8 bg-background/80 backdrop-blur-md z-10 sticky top-0">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="text-lg font-semibold text-white">{activeTab}</h2>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
               <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
               <input 
                 type="text" 
                 placeholder="Ask SANAD AI..." 
                 className="bg-surface border border-surface-hover rounded-full pl-9 pr-4 py-1.5 text-sm w-64 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500 transition-all text-white placeholder:text-text-secondary"
               />
            </div>
            <button className="relative p-2 text-text-secondary hover:text-white transition-colors">
               <Bell className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-brand-400 border border-surface-hover"></div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8">
          
          <div className="flex justify-between items-end mb-8">
             <div>
                <h3 className="text-2xl font-bold text-white mb-1">Active Projects</h3>
                <p className="text-text-secondary text-sm">Monitor your AI-analyzed portfolio and risk scores in real-time.</p>
             </div>
             <Button onClick={() => setIsModalOpen(true)} className="gap-2 shadow-lg shadow-accent-500/20">
                <Plus className="w-4 h-4" /> New Project
             </Button>
          </div>

          {loading && projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-8 h-8 border-2 border-accent-500 border-t-transparent rounded-full"
              />
              <span className="text-text-secondary text-sm animate-pulse">Syncing with Database...</span>
            </div>
          ) : projects.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-64 bg-surface/50 rounded-2xl border border-dashed border-surface-hover">
                <BrainCircuit className="w-12 h-12 text-brand-600 mb-3" />
                <p className="text-text-secondary mb-4">No projects found. Create one to start AI analysis.</p>
                <Button variant="outline" onClick={() => setIsModalOpen(true)}>Create First Project</Button>
             </div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
            >
              <AnimatePresence>
                {projects.map((project: any, i) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </main>

      <CreateProjectModal 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        onSubmit={handleCreateProject}
        loading={isSubmitting}
      />
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
        active 
          ? 'bg-accent-500/10 text-accent-400' 
          : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ProjectCard({ project }: { project: any }) {
  const isAnalyzed = project.status === 'ANALYZED';
  const riskColor = project.riskLevel === 'High' 
    ? 'text-red-400 bg-red-400/10 border-red-400/20' 
    : project.riskLevel === 'Medium' 
      ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' 
      : 'text-accent-400 bg-accent-400/10 border-accent-400/20';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="bg-surface rounded-xl p-5 border border-surface-hover hover:border-brand-500 transition-all group flex flex-col h-full shadow-sm"
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-base text-white leading-tight mb-1">{project.name}</h3>
          <span className="text-[11px] text-text-secondary">{formatDate(project.createdAt)}</span>
        </div>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 uppercase tracking-wider ${
          isAnalyzed ? 'bg-surface-hover text-text-primary' : 'bg-brand-800 text-brand-300 animate-pulse'
        }`}>
          {!isAnalyzed && <div className="w-1.5 h-1.5 rounded-full bg-brand-400" />}
          {project.status}
        </span>
      </div>

      <div className="flex gap-4 mb-4 pb-4 border-b border-surface-hover mt-2">
        <div>
          <span className="block text-[10px] text-text-secondary uppercase tracking-wider mb-0.5">Budget</span>
          <span className="text-sm font-semibold text-white font-mono">{project.budget.toLocaleString()} SAR</span>
        </div>
        <div>
          <span className="block text-[10px] text-text-secondary uppercase tracking-wider mb-0.5">Timeline</span>
          <span className="text-sm font-semibold text-white font-mono">{project.duration} Mo</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {!isAnalyzed ? (
           <div className="flex-1 flex flex-col items-center justify-center py-4 opacity-50">
              <BrainCircuit className="w-6 h-6 text-brand-400 mb-2 animate-pulse" />
              <span className="text-xs text-text-secondary">AI is analyzing context...</span>
           </div>
        ) : (
          <>
            <div className="flex items-center gap-1.5 mb-2">
              <BrainCircuit className="w-3.5 h-3.5 text-accent-500" />
              <span className="text-[11px] font-bold text-accent-500 uppercase tracking-wider">AI Synopsis</span>
            </div>
            <p className="text-xs text-text-secondary line-clamp-3 leading-relaxed mb-4 flex-1">
              {project.aiSummary}
            </p>
            <div className="flex justify-between items-center mt-auto">
               <span className="text-[11px] font-medium text-text-secondary">Risk Evaluation</span>
               <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${riskColor}`}>
                 {project.riskLevel}
               </span>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}