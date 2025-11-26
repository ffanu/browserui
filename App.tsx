import React, { useState } from 'react';
import { PROJECT_STRUCTURE, ROADMAP_STEPS, Icons } from './constants';
import { FileTree } from './components/FileTree';
import { ModuleTracker } from './components/ModuleTracker';
import { FingerprintLab } from './components/FingerprintLab';
import { ProfileManager } from './components/ProfileManager';
import { NetworkMonitor } from './components/NetworkMonitor';
import { StorageDashboard } from './components/StorageDashboard';
import { ClientHintsManager } from './components/ClientHintsManager';
import { BrowserShell } from './components/BrowserShell';
import { ProcessMonitor } from './components/ProcessMonitor';
import { ExtensionManager } from './components/ExtensionManager';
import { PerformanceMonitor } from './components/PerformanceMonitor';
import { CloudApiManager } from './components/CloudApiManager';
import { DocumentationViewer } from './components/DocumentationViewer';
import { NavItem } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('roadmap');

  const NAV_ITEMS: NavItem[] = [
    { id: 'roadmap', label: 'Roadmap & Status', icon: <Icons.Activity /> },
    { id: 'cloud-api', label: 'Remote Control API', icon: <Icons.Cloud /> },
    { id: 'network', label: 'Network Stack', icon: <Icons.Wifi /> },
    { id: 'client-hints', label: 'Client Hints', icon: <Icons.Smartphone /> },
    { id: 'architecture', label: 'Engine Architecture', icon: <Icons.Code /> },
    { id: 'storage', label: 'Client Storage', icon: <Icons.HardDrive /> },
    { id: 'profiles', label: 'Identity Profiles', icon: <Icons.Users /> },
    { id: 'browser-ui', label: 'Browser UI', icon: <Icons.AppWindow /> },
    { id: 'process-monitor', label: 'Process Monitor', icon: <Icons.Layers /> },
    { id: 'performance', label: 'Performance', icon: <Icons.Gauge /> },
    { id: 'extensions', label: 'Extensions', icon: <Icons.Puzzle /> }, 
    { id: 'fingerprint', label: 'Fingerprint Lab', icon: <Icons.Shield /> },
    { id: 'docs', label: 'Documentation', icon: <Icons.FileText /> },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'architecture':
        return (
          <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 shadow-2xl">
            <h2 className="text-2xl font-light text-slate-100 mb-6 border-b border-slate-800 pb-4">
              Project Structure
            </h2>
            <FileTree node={PROJECT_STRUCTURE} />
          </div>
        );
      case 'roadmap':
        return (
          <div className="space-y-6">
             <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-light text-slate-100">Development Roadmap</h2>
                <div className="text-sm text-slate-400">
                    Progress: <span className="text-primary-400 font-bold">100%</span>
                </div>
             </div>
             <ModuleTracker steps={ROADMAP_STEPS} />
          </div>
        );
      case 'cloud-api':
        return <CloudApiManager />;
      case 'network':
        return <NetworkMonitor />;
      case 'profiles':
        return <ProfileManager />;
      case 'storage':
        return <StorageDashboard />;
      case 'client-hints':
        return <ClientHintsManager />;
      case 'browser-ui':
        return <BrowserShell />;
      case 'process-monitor':
        return <ProcessMonitor />;
      case 'performance':
        return <PerformanceMonitor />;
      case 'extensions':
        return <ExtensionManager />;
      case 'fingerprint':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-light text-slate-100">Diagnostics & Fingerprinting</h2>
                <button className="px-4 py-1.5 bg-primary-600 hover:bg-primary-500 text-white text-sm rounded transition-colors flex items-center">
                    <span className="mr-2"><Icons.Activity /></span> Run Full Audit
                </button>
             </div>
            <FingerprintLab />
          </div>
        );
      case 'docs':
        return <DocumentationViewer />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center text-primary-400">
            <Icons.Shield />
            <h1 className="ml-3 text-xl font-bold tracking-tight text-white">HARMONIKA<span className="text-slate-500 font-light">ENGINE</span></h1>
          </div>
          <div className="mt-2 text-xs text-slate-500 uppercase tracking-widest font-semibold">
            DevConsole v0.1.7
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group
                ${activeTab === item.id 
                  ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20 shadow-[0_0_15px_rgba(14,165,233,0.1)]' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
            >
              <span className={`mr-3 ${activeTab === item.id ? 'text-primary-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded p-3 text-xs text-slate-400 border border-slate-700/50">
            <div className="flex justify-between mb-1">
              <span>Memory Pool</span>
              <span className="text-emerald-400">244MB</span>
            </div>
            <div className="flex justify-between mb-1">
              <span>Threads</span>
              <span className="text-blue-400">4 Active</span>
            </div>
            <div className="flex justify-between">
              <span>Network</span>
              <span className="text-yellow-400">Idle</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;