
import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Icons } from '../constants';

interface GCMetric {
    timestamp: string;
    value: number;
    type: 'scavenge' | 'mark-sweep';
}

export const PerformanceMonitor: React.FC = () => {
  const [gpuStatus] = useState([
    { feature: 'Rasterization', status: 'Hardware accelerated', class: 'text-emerald-400' },
    { feature: 'Video Decode', status: 'Hardware accelerated', class: 'text-emerald-400' },
    { feature: 'Video Encode', status: 'Hardware accelerated', class: 'text-emerald-400' },
    { feature: 'WebGL', status: 'Hardware accelerated', class: 'text-emerald-400' },
    { feature: 'Canvas', status: 'Hardware accelerated', class: 'text-emerald-400' },
  ]);

  const [memoryPools, setMemoryPools] = useState([
    { name: 'V8 Heap', used: 45, total: 128, color: 'bg-primary-500' },
    { name: 'DOM Nodes', used: 12, total: 64, color: 'bg-purple-500' },
    { name: 'GPU Memory', used: 320, total: 2048, color: 'bg-orange-500' },
    { name: 'Shared Memory', used: 8, total: 32, color: 'bg-blue-500' },
  ]);

  const [gcData, setGcData] = useState<GCMetric[]>([]);

  // Simulate GC Events
  useEffect(() => {
    const initialData: GCMetric[] = Array.from({ length: 20 }, (_, i) => ({
      timestamp: `00:${i < 10 ? '0'+i : i}`,
      value: Math.random() * 2 + 0.5,
      type: 'scavenge'
    }));
    setGcData(initialData);

    const interval = setInterval(() => {
        setGcData(prev => {
            const now = new Date();
            const timeString = `${now.getMinutes()}:${now.getSeconds() < 10 ? '0' + now.getSeconds() : now.getSeconds()}`;
            const isMajor = Math.random() > 0.8;
            const newValue = isMajor ? Math.random() * 15 + 5 : Math.random() * 2 + 0.5;
            
            const newMetric: GCMetric = { 
                timestamp: timeString, 
                value: newValue,
                type: isMajor ? 'mark-sweep' : 'scavenge'
            };

            const newData = [
                ...prev.slice(1), 
                newMetric
            ];
            return newData;
        });

        // Simulate Memory Fluctuation
        setMemoryPools(prev => prev.map(pool => ({
            ...pool,
            used: Math.min(pool.total, Math.max(0, pool.used + (Math.random() * 10 - 4)))
        })));

    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-2xl font-light text-slate-100">Performance Monitor</h2>
          <p className="text-sm text-slate-400 mt-1">Real-time resource usage, hardware acceleration, and GC tracking.</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>OPTIMIZED BUILD</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* GPU Acceleration Status */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center">
                  <span className="mr-2 text-purple-400"><Icons.Monitor /></span> Graphics Feature Status
              </h3>
              <div className="space-y-3">
                  {gpuStatus.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs border-b border-slate-800/50 pb-2 last:border-0 last:pb-0">
                          <span className="text-slate-400">{item.feature}</span>
                          <span className={`font-mono ${item.class}`}>{item.status}</span>
                      </div>
                  ))}
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span>FPS (Compositor)</span>
                      <span className="text-emerald-400 font-bold">60.0</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '98%' }}></div>
                  </div>
              </div>
          </div>

          {/* Memory Pools */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center">
                  <span className="mr-2 text-primary-400"><Icons.HardDrive /></span> Memory Pools
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {memoryPools.map((pool, idx) => (
                      <div key={idx} className="bg-slate-950 p-4 rounded border border-slate-800">
                          <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-medium text-slate-300">{pool.name}</span>
                              <span className="text-xs font-mono text-slate-500">{pool.used.toFixed(1)} / {pool.total} MB</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-2 mb-2 overflow-hidden">
                              <div 
                                className={`h-2 rounded-full transition-all duration-500 ${pool.color}`} 
                                style={{ width: `${(pool.used / pool.total) * 100}%` }}
                              ></div>
                          </div>
                          <div className="text-[10px] text-slate-600 flex justify-end">
                              {((pool.used / pool.total) * 100).toFixed(1)}% Usage
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </div>

      {/* Garbage Collection Timeline */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 h-[350px] flex flex-col">
           <div className="flex justify-between items-center mb-4">
               <h3 className="text-sm font-semibold text-slate-300 flex items-center">
                  <span className="mr-2 text-orange-400"><Icons.Activity /></span> Garbage Collection Pause Times
               </h3>
               <div className="flex items-center space-x-4 text-xs">
                   <div className="flex items-center"><span className="w-3 h-1 bg-emerald-500 mr-2 rounded"></span>Scavenge (Minor)</div>
                   <div className="flex items-center"><span className="w-3 h-1 bg-orange-500 mr-2 rounded"></span>Mark-Sweep (Major)</div>
               </div>
           </div>
           
           <div className="flex-1 w-full min-h-0">
               <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={gcData}>
                       <defs>
                           <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                               <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                           </linearGradient>
                       </defs>
                       <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                       <XAxis dataKey="timestamp" stroke="#64748b" fontSize={10} tickLine={false} />
                       <YAxis stroke="#64748b" fontSize={10} unit="ms" tickLine={false} />
                       <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }}
                            formatter={(value: number) => [`${value.toFixed(2)} ms`, 'Pause Duration']}
                       />
                       <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#0ea5e9" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorValue)" 
                            animationDuration={1000}
                       />
                   </AreaChart>
               </ResponsiveContainer>
           </div>
      </div>
    </div>
  );
};
