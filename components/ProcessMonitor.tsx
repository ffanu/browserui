
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { ProcessInfo } from '../types';

const getTypeColor = (type: string) => {
    switch(type) {
        case 'browser': return 'text-primary-400 bg-primary-500/10 border-primary-500/20';
        case 'gpu': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
        case 'network': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
        case 'renderer': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
        default: return 'text-slate-400 bg-slate-800 border-slate-700';
    }
};

const RenderProcessNode: React.FC<{ node: ProcessInfo, level?: number }> = ({ node, level = 0 }) => (
    <div className="mb-2">
        <div className={`flex items-center p-3 rounded-lg border mb-2 transition-all ${getTypeColor(node.type)}`} style={{ marginLeft: level * 24 + 'px' }}>
            <div className="mr-3">
                {node.type === 'browser' && <Icons.Layers />}
                {node.type === 'gpu' && <Icons.Monitor />}
                {node.type === 'network' && <Icons.Wifi />}
                {node.type === 'renderer' && <Icons.Layout />}
            </div>
            <div className="flex-1 grid grid-cols-12 gap-4 items-center">
                <div className="col-span-4 font-medium text-sm">{node.name}</div>
                <div className="col-span-2 text-xs font-mono text-slate-500">PID: {node.pid}</div>
                <div className="col-span-2 text-xs font-mono">CPU: {node.cpu}%</div>
                <div className="col-span-2 text-xs font-mono">Mem: {node.memory} MB</div>
                <div className="col-span-2 text-right">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-black/20">
                        {node.status}
                    </span>
                </div>
            </div>
        </div>
        {node.children && node.children.map(child => <RenderProcessNode key={child.pid} node={child} level={level + 1} />)}
    </div>
);

export const ProcessMonitor: React.FC = () => {
  const [processes, setProcesses] = useState<ProcessInfo[]>([
    {
        pid: 1024,
        type: 'browser',
        name: 'Browser Process (Kernel)',
        cpu: 1.2,
        memory: 145.5,
        status: 'running',
        children: [
            { pid: 1025, type: 'gpu', name: 'GPU Process', cpu: 4.5, memory: 320.1, status: 'running' },
            { pid: 1026, type: 'network', name: 'Network Service', cpu: 0.8, memory: 45.2, status: 'running' },
            { pid: 1027, type: 'renderer', name: 'Renderer: New Tab', cpu: 0.1, memory: 85.4, status: 'sleeping' },
        ]
    }
  ]);

  // Simulate stats fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
        setProcesses(prev => {
            const updateProcess = (p: ProcessInfo): ProcessInfo => ({
                ...p,
                cpu: Math.max(0, parseFloat((p.cpu + (Math.random() - 0.5)).toFixed(1))),
                memory: Math.max(10, parseFloat((p.memory + (Math.random() * 2 - 1)).toFixed(1))),
                children: p.children ? p.children.map(updateProcess) : undefined
            });
            return prev.map(updateProcess);
        });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-2xl font-light text-slate-100">Process Monitor</h2>
          <p className="text-sm text-slate-400 mt-1">Multi-process architecture visualization and resource tracking.</p>
        </div>
        <div className="flex items-center space-x-4 text-xs text-slate-500">
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-primary-400 mr-2"></span> Browser</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-purple-400 mr-2"></span> GPU</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-emerald-400 mr-2"></span> Renderer</div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 min-h-[500px]">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800">
               <h3 className="text-lg font-light text-slate-200">Active Processes Tree</h3>
               <button className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded transition-colors border border-slate-700">
                   End Task
               </button>
          </div>
          
          <div className="space-y-2">
              {processes.map(p => <RenderProcessNode key={p.pid} node={p} />)}
          </div>
      </div>
    </div>
  );
};
