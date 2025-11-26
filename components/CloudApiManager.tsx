
import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../constants';
import { CloudSession, ApiLog } from '../types';

export const CloudApiManager: React.FC = () => {
  const [serverStatus, setServerStatus] = useState<'running' | 'stopped'>('running');
  const [apiKey, setApiKey] = useState('hk_live_8a92b3c4d5e6f7g8h9i0');
  const [sessions, setSessions] = useState<CloudSession[]>([]);
  const [logs, setLogs] = useState<ApiLog[]>([]);
  const [allocatedPorts, setAllocatedPorts] = useState<number[]>([]);
  const consoleEndRef = useRef<HTMLDivElement>(null);

  // --- Driver Manager State ---
  const [driverStatus, setDriverStatus] = useState<'missing' | 'downloading' | 'extracting' | 'ready'>('missing');
  const [downloadProgress, setDownloadProgress] = useState(0);

  // --- Helper: Port Allocator ---
  const allocatePort = (min = 30000, max = 60000): number => {
      let port = Math.floor(Math.random() * (max - min + 1) + min);
      while (allocatedPorts.includes(port)) {
          port = Math.floor(Math.random() * (max - min + 1) + min);
      }
      return port;
  };

  // --- Actions: Download Driver ---
  const handleDownloadDriver = () => {
      if (driverStatus !== 'missing') return;
      setDriverStatus('downloading');
      
      // Simulate checking version first
      addLog('GET', '/downloads/latest_release', 200, 'Found v120.0.6099.109');
      
      setTimeout(() => {
        addLog('GET', '/downloads/chromedriver_linux64.zip', 202, 'Started download...');
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.floor(Math.random() * 15) + 5;
            if (progress >= 100) {
                clearInterval(interval);
                setDownloadProgress(100);
                setDriverStatus('extracting');
                addLog('POST', '/system/extract', 200, 'Unzipping chromedriver to /bin');
                setTimeout(() => {
                    setDriverStatus('ready');
                    addLog('GET', '/bin/chromedriver --version', 200, 'ChromeDriver 120.0.6099.109');
                }, 2000);
            } else {
                setDownloadProgress(progress);
            }
        }, 500);
      }, 1000);
  };

  // --- Actions: Start Profile Session ---
  const handleStartSession = () => {
      if (driverStatus !== 'ready') {
          alert("Error: Chromedriver is missing. Please download it from the Driver Manager panel first.");
          addLog('POST', '/api/v1/profile/start', 500, 'Error: Engine binary (chromedriver) not found');
          return;
      }

      const profileId = `prof-${Math.floor(Math.random() * 1000)}`;
      const cdpPort = allocatePort();
      const proxyPort = allocatePort();
      
      const newSession: CloudSession = {
          profile_id: profileId,
          status: 'running',
          ip_address: `192.168.1.${Math.floor(Math.random() * 255)}`,
          port_cdp: cdpPort,
          port_proxy: proxyPort,
          ws_endpoint: `ws://127.0.0.1:${cdpPort}/devtools/browser/${Math.random().toString(36).substring(7)}`,
          uptime: '0s'
      };

      setSessions(prev => [...prev, newSession]);
      setAllocatedPorts(prev => [...prev, cdpPort, proxyPort]);
      addLog('POST', '/api/v1/profile/start', 200, JSON.stringify({ profile_id: profileId, engine: 'chromedriver', headless: true }));
  };

  // --- Actions: Stop Profile Session ---
  const handleStopSession = (id: string) => {
      const session = sessions.find(s => s.profile_id === id);
      if (session) {
          setSessions(prev => prev.filter(s => s.profile_id !== id));
          setAllocatedPorts(prev => prev.filter(p => p !== session.port_cdp && p !== session.port_proxy));
          addLog('POST', '/api/v1/profile/stop', 200, JSON.stringify({ profile_id: id }));
      }
  };

  // --- Helper: Add Log ---
  const addLog = (method: 'POST' | 'GET' | 'DELETE', endpoint: string, status: number, payload?: string) => {
      const newLog: ApiLog = {
          id: Math.random().toString(36).substring(7),
          method,
          endpoint,
          status,
          timestamp: new Date().toISOString().split('T')[1].split('.')[0],
          latency: `${Math.floor(Math.random() * 50 + 10)}ms`,
          payload
      };
      setLogs(prev => [...prev.slice(-15), newLog]);
  };

  // --- Effect: Auto-scroll Logs ---
  useEffect(() => {
      consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // --- Effect: Simulate Incoming Traffic ---
  useEffect(() => {
      if (serverStatus === 'stopped') return;
      const interval = setInterval(() => {
          if (Math.random() > 0.8) {
              const endpoints = [
                  { m: 'GET', u: '/api/v1/profile/list' },
                  { m: 'GET', u: '/api/v1/profile/ports' },
                  { m: 'GET', u: '/api/v1/health' }
              ];
              const rand = endpoints[Math.floor(Math.random() * endpoints.length)];
              addLog(rand.m as any, rand.u, 200);
          }
      }, 4000);
      return () => clearInterval(interval);
  }, [serverStatus]);

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-light text-slate-100 flex items-center">
              <span className="mr-3 text-primary-400"><Icons.Cloud /></span>
              Remote Control API
          </h2>
          <p className="text-sm text-slate-400 mt-1">Cloud Engine Controller & Automated Port Management.</p>
        </div>
        <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 px-3 py-1.5 rounded border ${
                serverStatus === 'running' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
                <div className={`w-2 h-2 rounded-full ${serverStatus === 'running' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-xs font-bold uppercase">{serverStatus === 'running' ? 'API SERVER ONLINE' : 'OFFLINE'}</span>
            </div>
            <button 
                onClick={() => setServerStatus(prev => prev === 'running' ? 'stopped' : 'running')}
                className={`text-xs px-4 py-2 rounded font-medium transition-colors ${
                    serverStatus === 'running' ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
            >
                {serverStatus === 'running' ? 'STOP SERVER' : 'START SERVER'}
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
          
          {/* Left Column: Session Registry */}
          <div className="lg:col-span-2 flex flex-col space-y-6">
              
              {/* Driver Management Panel */}
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                      <div className="p-3 bg-slate-800 rounded text-slate-400">
                          <Icons.Server />
                      </div>
                      <div>
                          <div className="text-sm font-semibold text-slate-200">Engine Driver (Chromedriver)</div>
                          <div className="text-xs text-slate-500 flex items-center">
                              Status: 
                              <span className={`ml-2 uppercase font-bold ${
                                  driverStatus === 'ready' ? 'text-emerald-400' : 
                                  driverStatus === 'missing' ? 'text-red-400' : 'text-amber-400'
                              }`}>
                                  {driverStatus}
                              </span>
                          </div>
                      </div>
                  </div>

                  <div className="flex-1 mx-8">
                       {driverStatus === 'downloading' && (
                           <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden relative">
                               <div className="bg-primary-500 h-full transition-all duration-300" style={{ width: `${downloadProgress}%` }}></div>
                           </div>
                       )}
                       {driverStatus === 'extracting' && (
                           <div className="text-xs text-amber-400 animate-pulse font-mono">Extracting to /bin/chromedriver...</div>
                       )}
                       {driverStatus === 'ready' && (
                           <div className="text-xs text-emerald-500 font-mono">v120.0.6099.109 • /bin/chromedriver</div>
                       )}
                  </div>

                  <button 
                    onClick={handleDownloadDriver}
                    disabled={driverStatus !== 'missing'}
                    className={`flex items-center px-4 py-2 rounded text-xs font-medium transition-all ${
                        driverStatus === 'missing' 
                        ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-500/20' 
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    }`}
                  >
                      {driverStatus === 'missing' ? (
                          <>
                            <span className="mr-2"><Icons.Download /></span> Download
                          </>
                      ) : driverStatus === 'ready' ? 'Installed' : 'Processing...'}
                  </button>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-4">
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
                      <div>
                          <div className="text-slate-500 text-xs uppercase font-bold tracking-wider">Active Sessions</div>
                          <div className="text-2xl font-light text-slate-100">{sessions.length}</div>
                      </div>
                      <div className="p-2 bg-slate-800 rounded text-primary-400"><Icons.Users /></div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
                      <div>
                          <div className="text-slate-500 text-xs uppercase font-bold tracking-wider">Ports Alloc</div>
                          <div className="text-2xl font-light text-slate-100">{allocatedPorts.length}</div>
                      </div>
                      <div className="p-2 bg-slate-800 rounded text-orange-400"><Icons.Wifi /></div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
                      <div>
                          <div className="text-slate-500 text-xs uppercase font-bold tracking-wider">Uptime</div>
                          <div className="text-2xl font-light text-slate-100">4d 12h</div>
                      </div>
                      <div className="p-2 bg-slate-800 rounded text-emerald-400"><Icons.Activity /></div>
                  </div>
              </div>

              {/* Registry Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg flex-1 flex flex-col overflow-hidden">
                   <div className="p-4 border-b border-slate-800 bg-slate-850 flex justify-between items-center">
                      <h3 className="text-sm font-semibold text-slate-300">Session Registry</h3>
                      <button 
                        onClick={handleStartSession} 
                        disabled={serverStatus !== 'running'}
                        className="text-xs bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 py-1.5 rounded flex items-center"
                      >
                          <span className="mr-1"><Icons.Plus /></span> New Session
                      </button>
                   </div>
                   <div className="overflow-y-auto flex-1 p-0">
                       <table className="w-full text-left text-xs">
                           <thead className="bg-slate-800/50 text-slate-400 font-medium sticky top-0">
                               <tr>
                                   <th className="p-3">Profile ID</th>
                                   <th className="p-3">Status</th>
                                   <th className="p-3">Ports (CDP / Proxy)</th>
                                   <th className="p-3">WS Endpoint</th>
                                   <th className="p-3 text-right">Actions</th>
                               </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-800">
                               {sessions.map(session => (
                                   <tr key={session.profile_id} className="hover:bg-slate-800/30 transition-colors group">
                                       <td className="p-3 font-mono text-primary-400">{session.profile_id}</td>
                                       <td className="p-3">
                                           <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] uppercase font-bold">
                                               {session.status}
                                           </span>
                                       </td>
                                       <td className="p-3 font-mono text-slate-300">
                                           <span className="text-orange-300">{session.port_cdp}</span>
                                           <span className="mx-1 text-slate-600">/</span>
                                           <span className="text-blue-300">{session.port_proxy}</span>
                                       </td>
                                       <td className="p-3">
                                           <div className="max-w-[150px] truncate font-mono text-slate-500" title={session.ws_endpoint}>
                                               {session.ws_endpoint}
                                           </div>
                                       </td>
                                       <td className="p-3 text-right">
                                           <button 
                                                onClick={() => handleStopSession(session.profile_id)}
                                                className="text-slate-500 hover:text-red-400 transition-colors"
                                           >
                                               <Icons.Trash />
                                           </button>
                                       </td>
                                   </tr>
                               ))}
                               {sessions.length === 0 && (
                                   <tr>
                                       <td colSpan={5} className="p-8 text-center text-slate-600 italic">
                                           No active browser sessions. Start a profile via API or button above.
                                       </td>
                                   </tr>
                               )}
                           </tbody>
                       </table>
                   </div>
              </div>
          </div>

          {/* Right Column: API Console & Config */}
          <div className="lg:col-span-1 flex flex-col space-y-6">
              
              {/* API Key Config */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-lg">
                  <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center">
                      <span className="mr-2 text-primary-400"><Icons.Lock /></span> Authentication
                  </h3>
                  <div className="space-y-2">
                      <label className="text-xs text-slate-500">Master API Key</label>
                      <div className="flex space-x-2">
                          <input 
                            type="text" 
                            value={apiKey} 
                            readOnly 
                            className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-300"
                          />
                          <button className="p-1.5 bg-slate-800 border border-slate-700 rounded text-slate-400 hover:text-white">
                              <Icons.Edit />
                          </button>
                      </div>
                      <p className="text-[10px] text-slate-600">Use <code>x-api-key</code> header for all requests.</p>
                  </div>
              </div>

              {/* Port Map Viz */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-lg flex-1 max-h-[250px] flex flex-col">
                  <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center justify-between">
                      <div className="flex items-center"><span className="mr-2 text-orange-400"><Icons.Layout /></span> Port Randomizer</div>
                      <span className="text-[10px] text-slate-500">30000-60000</span>
                  </h3>
                  <div className="flex-1 bg-slate-950 rounded border border-slate-800 p-2 overflow-y-auto custom-scrollbar">
                      <div className="flex flex-wrap gap-1">
                          {Array.from({length: 40}).map((_, i) => {
                              const isAllocated = i < allocatedPorts.length;
                              return (
                                  <div 
                                    key={i} 
                                    className={`w-3 h-3 rounded-sm ${isAllocated ? 'bg-orange-500' : 'bg-slate-800'}`}
                                    title={isAllocated ? 'Allocated' : 'Available'}
                                  ></div>
                              )
                          })}
                          <span className="text-[10px] text-slate-600 ml-1 self-center">...</span>
                      </div>
                  </div>
              </div>

              {/* Live API Console */}
              <div className="bg-slate-950 border border-slate-800 rounded-lg flex-1 flex flex-col overflow-hidden font-mono shadow-inner">
                  <div className="p-2 border-b border-slate-800 bg-slate-900 flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-2">Server Console Output</span>
                      <div className="flex space-x-1">
                          <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                          <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                          <div className="w-2 h-2 rounded-full bg-emerald-500/50"></div>
                      </div>
                  </div>
                  <div className="flex-1 p-3 overflow-y-auto text-[10px] space-y-2 custom-scrollbar">
                      {logs.length === 0 && <span className="text-slate-600 opacity-50">Waiting for requests...</span>}
                      {logs.map(log => (
                          <div key={log.id} className="animate-in fade-in slide-in-from-left-2">
                              <div className="flex items-center space-x-2">
                                  <span className="text-slate-500">[{log.timestamp}]</span>
                                  <span className={`font-bold ${
                                      log.method === 'POST' ? 'text-blue-400' : 
                                      log.method === 'DELETE' ? 'text-red-400' : 'text-emerald-400'
                                  }`}>{log.method}</span>
                                  <span className="text-slate-300">{log.endpoint}</span>
                                  <span className="text-slate-500 ml-auto">{log.latency}</span>
                              </div>
                              {log.payload && (
                                  <div className="ml-14 text-slate-500 truncate opacity-70 border-l border-slate-700 pl-2 mt-0.5">
                                      {log.payload}
                                  </div>
                              )}
                              <div className="ml-14 text-emerald-600">
                                  &lt; HTTP {log.status} OK
                              </div>
                          </div>
                      ))}
                      <div ref={consoleEndRef} />
                  </div>
              </div>

          </div>
      </div>
    </div>
  );
};
