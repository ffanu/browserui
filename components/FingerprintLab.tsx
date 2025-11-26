
import React, { useEffect, useState, useRef } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { Icons, WEBGL_PRESETS, UA_PRESETS } from '../constants';
import { FingerprintConfig } from '../types';

const ScannerResult = ({ name, result, status }: { name: string, result: string, status: 'pass' | 'fail' | 'warn' }) => (
    <div className="flex justify-between items-center bg-slate-950 p-3 rounded border border-slate-800">
        <span className="text-sm text-slate-300">{name}</span>
        <div className="flex items-center">
            <span className={`text-xs mr-3 ${status === 'pass' ? 'text-slate-400' : 'text-slate-400'}`}>{result}</span>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                status === 'pass' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                status === 'warn' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}>
                {status.toUpperCase()}
            </span>
        </div>
    </div>
);

export const FingerprintLab: React.FC = () => {
  // --- Engine Configuration State ---
  const [config, setConfig] = useState<FingerprintConfig>({
    navigator: {
      userAgent: UA_PRESETS[0].ua,
      platform: UA_PRESETS[0].platform,
      hardwareConcurrency: 8,
      deviceMemory: 16,
      language: 'en-US'
    },
    webgl: {
      vendor: WEBGL_PRESETS[0].vendor,
      renderer: WEBGL_PRESETS[0].renderer
    },
    canvas: {
      noiseLevel: 25, // percentage
      shift: 0
    },
    audio: {
      noiseLevel: 15
    },
    webrtc: {
      spoofIp: '192.168.1.105',
      spoofPublicIp: '45.12.89.123',
      iceSpoofing: true,
      policy: 'disable_non_proxied_udp'
    },
    mediaDevices: {
      audioInputs: 1,
      videoInputs: 1,
      audioOutputs: 1,
      spoofIds: true
    }
  });

  // --- Live Simulation State ---
  const [canvasHash, setCanvasHash] = useState<string>('Computing...');
  const [audioHash, setAudioHash] = useState<string>('Computing...');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // --- Effect: Simulate Fingerprint Generation based on Config ---
  useEffect(() => {
    // 1. Simulate Canvas Hash Generation with Noise
    const generateCanvasHash = () => {
      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      
      // Clear
      ctx.clearRect(0, 0, 200, 50);
      
      // Draw Base
      ctx.textBaseline = "top";
      ctx.font = "14px 'Arial'";
      ctx.fillStyle = "#f60";
      ctx.fillRect(125, 1, 62, 20);
      ctx.fillStyle = "#069";
      ctx.fillText("Harmonika", 2, 15);
      
      // Apply Noise based on Config
      if (config.canvas.noiseLevel > 0) {
          const imageData = ctx.getImageData(0, 0, 200, 50);
          const data = imageData.data;
          const factor = config.canvas.noiseLevel * 0.05; // Scaling factor
          for (let i = 0; i < data.length; i += 4) {
             // Subtly alter RGB values
             if (i % 100 === 0) {
                 data[i] = data[i] + (Math.random() * factor);
             }
          }
          ctx.putImageData(imageData, 0, 0);
      }

      // Hash
      const dataUrl = canvasRef.current.toDataURL();
      let hash = 0;
      for (let i = 0; i < dataUrl.length; i++) {
        const char = dataUrl.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
      }
      setCanvasHash(`SHA-${Math.abs(hash).toString(16).substring(0, 12)}...`);
    };

    // 2. Simulate Audio Hash
    const generateAudioHash = () => {
       // Deterministic base + config noise
       const base = 987654321;
       const noise = config.audio.noiseLevel * 12345;
       const result = base + noise;
       setAudioHash(`AC-${result.toString(16).substring(0, 14)}`);
    };

    generateCanvasHash();
    generateAudioHash();

  }, [config.canvas.noiseLevel, config.audio.noiseLevel]);

  // Handle Updates
  const updateNavigator = (key: keyof typeof config.navigator, value: any) => {
    setConfig(prev => ({ ...prev, navigator: { ...prev.navigator, [key]: value } }));
  };

  const updateWebglPreset = (index: number) => {
     const preset = WEBGL_PRESETS[index];
     setConfig(prev => ({ ...prev, webgl: { vendor: preset.vendor, renderer: preset.renderer } }));
  };

  const updateUAPreset = (index: number) => {
    const preset = UA_PRESETS[index];
    setConfig(prev => ({ ...prev, navigator: { ...prev.navigator, userAgent: preset.ua, platform: preset.platform } }));
  };
  
  const updateMediaDevice = (key: keyof typeof config.mediaDevices, value: any) => {
      setConfig(prev => ({ ...prev, mediaDevices: { ...prev.mediaDevices, [key]: value } }));
  };

  // Chart Data based on Config Quality (Simulated Score)
  const chartData = [
    { subject: 'Canvas', A: 100 - (config.canvas.noiseLevel > 50 ? 20 : 0), B: 100, fullMark: 150 },
    { subject: 'WebGL', A: config.webgl.vendor.includes('Google') ? 100 : 70, B: 100, fullMark: 150 },
    { subject: 'Audio', A: 100 - (config.audio.noiseLevel > 50 ? 20 : 0), B: 100, fullMark: 150 },
    { subject: 'Nav', A: config.navigator.userAgent.includes('Headless') ? 30 : 95, B: 100, fullMark: 150 },
    { subject: 'WebRTC', A: config.webrtc.policy === 'disable_non_proxied_udp' ? 100 : 60, B: 100, fullMark: 150 },
  ];

  const MetricCard = ({ title, value, status }: { title: string, value: string, status: 'secure' | 'risk' | 'neutral' }) => (
    <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
      <div className="flex justify-between items-center mb-1">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
        {status === 'secure' && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]"></div>}
        {status === 'risk' && <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]"></div>}
      </div>
      <div className="font-mono text-xs text-slate-200 truncate" title={value}>{value}</div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
      
      {/* Left Column: Configuration Panel */}
      <div className="lg:col-span-5 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
         <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-light text-slate-100 flex items-center">
                <span className="mr-2 text-primary-400"><Icons.Sliders /></span> Engine Configuration
            </h3>
            <span className="text-xs bg-primary-900/30 text-primary-400 border border-primary-500/20 px-2 py-0.5 rounded">
                Active Profile
            </span>
         </div>

         {/* 1. Navigator Spoofer */}
         <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-slate-300 mb-4 border-b border-slate-800 pb-2">Navigator Properties</h4>
            
            <div className="space-y-4">
                <div>
                    <label className="text-xs text-slate-500 mb-1 block">User Agent Preset</label>
                    <select 
                        className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500"
                        onChange={(e) => updateUAPreset(parseInt(e.target.value))}
                    >
                        {UA_PRESETS.map((p, i) => <option key={i} value={i}>{p.label}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-xs text-slate-500 mb-1 block">Raw User Agent</label>
                    <textarea 
                        rows={3}
                        value={config.navigator.userAgent}
                        onChange={(e) => updateNavigator('userAgent', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded text-[10px] text-slate-400 p-2 font-mono outline-none focus:border-primary-500"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-slate-500 mb-1 block">Platform</label>
                        <input 
                            type="text" 
                            value={config.navigator.platform} 
                            onChange={(e) => updateNavigator('platform', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-500 mb-1 block">Hardware Concurrency</label>
                        <div className="flex items-center space-x-2">
                            <input 
                                type="range" min="2" max="32" step="2"
                                value={config.navigator.hardwareConcurrency}
                                onChange={(e) => updateNavigator('hardwareConcurrency', parseInt(e.target.value))}
                                className="flex-1 accent-primary-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                            />
                            <span className="text-xs font-mono w-6 text-right">{config.navigator.hardwareConcurrency}</span>
                        </div>
                    </div>
                </div>
            </div>
         </div>

         {/* 2. WebGL & Graphics */}
         <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-slate-300 mb-4 border-b border-slate-800 pb-2">WebGL & Graphics</h4>
            
            <div className="space-y-4">
                 <div>
                    <label className="text-xs text-slate-500 mb-1 block">GPU Preset</label>
                    <select 
                        className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500"
                        onChange={(e) => updateWebglPreset(parseInt(e.target.value))}
                    >
                        {WEBGL_PRESETS.map((p, i) => <option key={i} value={i}>{p.label}</option>)}
                    </select>
                </div>
                <div className="p-2 bg-slate-950 rounded border border-slate-800">
                    <div className="text-[10px] text-slate-500">Unmasked Renderer</div>
                    <div className="text-[10px] text-primary-400 font-mono truncate">{config.webgl.renderer}</div>
                </div>
                
                <div className="pt-2 border-t border-slate-800/50">
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-slate-400">Canvas Noise Injection</label>
                        <span className="text-xs text-orange-400">{config.canvas.noiseLevel}%</span>
                    </div>
                    <input 
                        type="range" min="0" max="100" 
                        value={config.canvas.noiseLevel}
                        onChange={(e) => setConfig(prev => ({...prev, canvas: {...prev.canvas, noiseLevel: parseInt(e.target.value)}}))}
                        className="w-full accent-orange-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>
            </div>
         </div>

         {/* 3. Audio & WebRTC */}
         <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-slate-300 mb-4 border-b border-slate-800 pb-2">Audio & WebRTC</h4>
            
            <div className="space-y-4">
                 <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-slate-400">AudioContext Noise</label>
                        <span className="text-xs text-purple-400">{config.audio.noiseLevel}%</span>
                    </div>
                    <input 
                        type="range" min="0" max="100" 
                        value={config.audio.noiseLevel}
                        onChange={(e) => setConfig(prev => ({...prev, audio: {...prev.audio, noiseLevel: parseInt(e.target.value)}}))}
                        className="w-full accent-purple-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="text-xs text-slate-500 mb-1 block">WebRTC Policy</label>
                        <select 
                            value={config.webrtc.policy}
                            onChange={(e) => setConfig(prev => ({...prev, webrtc: {...prev.webrtc, policy: e.target.value as any}}))}
                            className="w-full bg-slate-950 border border-slate-700 rounded text-[10px] text-slate-300 p-2 outline-none focus:border-primary-500"
                        >
                            <option value="allow_all">Allow All (Risk)</option>
                            <option value="disable_non_proxied_udp">Disable Non-Proxied UDP</option>
                            <option value="public_interface_only">Public Interface Only</option>
                        </select>
                     </div>
                     <div>
                        <label className="text-xs text-slate-500 mb-1 block">Local IP Spoof</label>
                        <input 
                            type="text" 
                            value={config.webrtc.spoofIp} 
                            onChange={(e) => setConfig(prev => ({...prev, webrtc: {...prev.webrtc, spoofIp: e.target.value}}))}
                            className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500 font-mono"
                        />
                     </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                     <div>
                         <label className="text-xs text-slate-500 mb-1 block">Public IP (ICE)</label>
                         <input 
                            type="text"
                            value={config.webrtc.spoofPublicIp}
                            onChange={(e) => setConfig(prev => ({...prev, webrtc: {...prev.webrtc, spoofPublicIp: e.target.value}}))}
                            className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500 font-mono"
                         />
                     </div>
                     <div className="flex items-end">
                         <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer mb-2">
                             <input 
                                type="checkbox"
                                checked={config.webrtc.iceSpoofing}
                                onChange={(e) => setConfig(prev => ({...prev, webrtc: {...prev.webrtc, iceSpoofing: e.target.checked}}))}
                                className="rounded border-slate-700 bg-slate-950 text-primary-500"
                             />
                             <span>Inject Fake ICE</span>
                         </label>
                     </div>
                </div>
            </div>
         </div>
         
         {/* 4. Media Devices */}
         <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-slate-300 mb-4 border-b border-slate-800 pb-2">Media Devices</h4>
            
            <div className="space-y-4">
                 <div className="flex items-center justify-between">
                     <label className="text-xs text-slate-500">Spoof Device IDs</label>
                     <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={config.mediaDevices.spoofIds} onChange={(e) => updateMediaDevice('spoofIds', e.target.checked)} className="sr-only peer" />
                        <div className="w-8 h-4 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-500"></div>
                     </label>
                 </div>
                 
                 <div className="grid grid-cols-3 gap-3">
                     <div>
                        <label className="text-[10px] text-slate-500 mb-1 block">Audio Inputs</label>
                        <input 
                            type="number" min="0" max="5"
                            value={config.mediaDevices.audioInputs}
                            onChange={(e) => updateMediaDevice('audioInputs', parseInt(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 text-center"
                        />
                     </div>
                     <div>
                        <label className="text-[10px] text-slate-500 mb-1 block">Video Inputs</label>
                        <input 
                            type="number" min="0" max="5"
                            value={config.mediaDevices.videoInputs}
                            onChange={(e) => updateMediaDevice('videoInputs', parseInt(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 text-center"
                        />
                     </div>
                     <div>
                        <label className="text-[10px] text-slate-500 mb-1 block">Audio Output</label>
                        <input 
                            type="number" min="0" max="5"
                            value={config.mediaDevices.audioOutputs}
                            onChange={(e) => updateMediaDevice('audioOutputs', parseInt(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 text-center"
                        />
                     </div>
                 </div>
            </div>
         </div>

      </div>

      {/* Right Column: Live Diagnostics */}
      <div className="lg:col-span-7 flex flex-col h-full">
         <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-light text-slate-100 flex items-center">
                <span className="mr-2 text-emerald-400"><Icons.Shield /></span> Live Fingerprint Simulation
            </h3>
            <button className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded transition-colors">
                Reset to Native
            </button>
         </div>

         <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 flex-1 flex flex-col">
             
             {/* Radar Chart */}
             <div className="flex-1 w-full min-h-[250px] relative">
                 <div className="absolute top-0 right-0 z-10">
                     <div className="bg-slate-800/80 backdrop-blur rounded p-2 border border-slate-700 text-xs">
                         <div className="flex items-center mb-1">
                             <div className="w-2 h-2 rounded-full bg-primary-500 mr-2"></div>
                             <span className="text-slate-300">Current Config</span>
                         </div>
                         <div className="flex items-center">
                             <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></div>
                             <span className="text-slate-300">Target Profile</span>
                         </div>
                     </div>
                 </div>
                 <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                        <Radar name="Config" dataKey="A" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.4} />
                        <Radar name="Target" dataKey="B" stroke="#10b981" fill="#10b981" fillOpacity={0.1} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                    </RadarChart>
                </ResponsiveContainer>
             </div>

             {/* Metric Output Grid */}
             <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                 <MetricCard 
                    title="User Agent" 
                    value={config.navigator.userAgent.substring(0, 30) + "..."}
                    status={config.navigator.userAgent.length > 0 ? 'secure' : 'risk'}
                 />
                 <MetricCard 
                    title="WebGL Vendor" 
                    value={config.webgl.vendor}
                    status="secure"
                 />
                 <MetricCard 
                    title="Canvas Hash" 
                    value={canvasHash}
                    status={config.canvas.noiseLevel > 0 ? 'secure' : 'neutral'}
                 />
                 <MetricCard 
                    title="Audio Hash" 
                    value={audioHash}
                    status={config.audio.noiseLevel > 0 ? 'secure' : 'neutral'}
                 />
                 <MetricCard 
                    title="WebRTC Public IP" 
                    value={config.webrtc.iceSpoofing ? config.webrtc.spoofPublicIp : 'Exposed!'}
                    status={config.webrtc.iceSpoofing ? 'secure' : 'risk'}
                 />
                  <MetricCard 
                    title="Media Devices" 
                    value={`${config.mediaDevices.audioInputs} In / ${config.mediaDevices.videoInputs} Cam / ${config.mediaDevices.audioOutputs} Out`}
                    status={config.mediaDevices.spoofIds ? 'secure' : 'neutral'}
                 />
             </div>
             
             {/* External Scanner Simulation */}
             <div className="mt-6 bg-slate-900 border border-slate-800 rounded-lg p-5">
                 <h4 className="text-sm font-semibold text-slate-300 mb-4 flex items-center justify-between">
                     <span>External Scanner Simulation</span>
                     <span className="text-[10px] text-slate-500 font-normal">Real-time Check</span>
                 </h4>
                 <div className="space-y-3">
                     <ScannerResult 
                        name="BrowserLeaks (Canvas)" 
                        result={config.canvas.noiseLevel > 0 ? "100% Unique (No Noise Detected)" : "Identical to Native"} 
                        status={config.canvas.noiseLevel > 0 ? 'pass' : 'warn'} 
                     />
                     <ScannerResult 
                        name="PixelScan (Media)" 
                        result={config.mediaDevices.spoofIds ? "Consistent (IDs Spoofed)" : "Hardware Enumerated"} 
                        status={config.mediaDevices.spoofIds ? 'pass' : 'warn'} 
                     />
                     <ScannerResult 
                        name="JA3 Fingerprint" 
                        result="Matches Chrome 120 (Greased)" 
                        status="pass" 
                     />
                     <ScannerResult 
                        name="WebRTC Leak Test" 
                        result={
                             config.webrtc.policy === 'disable_non_proxied_udp' 
                                ? (config.webrtc.iceSpoofing ? `Proxied (Fake ICE: ${config.webrtc.spoofPublicIp})` : "No Leak (UDP Blocked)") 
                                : "Public IP Exposed"
                        } 
                        status={config.webrtc.policy === 'disable_non_proxied_udp' ? 'pass' : 'fail'} 
                     />
                 </div>
             </div>

             {/* Warning Panel */}
             <div className="mt-6 bg-slate-950/50 rounded p-3 border border-slate-800 text-xs text-slate-400">
                 <div className="flex items-center mb-1 text-slate-300 font-semibold">
                     <Icons.Code />
                     <span className="ml-2">Engine Injection Output</span>
                 </div>
                 <code className="font-mono text-primary-300/80 block break-all">
                    Object.defineProperty(navigator, 'userAgent', &#123; get: () =&gt; "{config.navigator.userAgent.substring(0, 40)}..." &#125;);
                 </code>
             </div>
         </div>
      </div>
      
      {/* Hidden Canvas for calculation */}
      <canvas ref={canvasRef} className="hidden" width={200} height={50} />
    </div>
  );
};
