
import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../constants';
import { Cookie } from '../types';

const MOCK_COOKIES: Cookie[] = [
  { id: '1', name: 'session_id', value: 'a9b8c7d6e5f4', domain: '.example.com', path: '/', secure: true, httpOnly: true, sameSite: 'Strict', expiration: 'Session' },
  { id: '2', name: 'user_prefs', value: 'dark_mode=true&lang=en', domain: '.example.com', path: '/', secure: true, httpOnly: false, sameSite: 'Lax', expiration: '2024-12-31' },
  { id: '3', name: '_ga', value: 'GA1.2.1029384.1928374', domain: '.analytics.google', path: '/', secure: false, httpOnly: false, sameSite: 'None', expiration: '2025-01-15' },
];

type ConnectionStatus = 'DISABLED' | 'CONNECTING' | 'ESTABLISHED';

export const NetworkMonitor: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([]);
  
  // Simulation Constants
  const DEST_IP = "142.250.190.46";
  const DEST_PORT = 443;
  
  // Advanced HTTP/3 Configuration
  const [http3Config, setHttp3Config] = useState({
    enabled: true,
    zeroRtt: true,
    connectionMigration: true,
    congestionControl: 'BBRv2' as 'BBRv2' | 'CUBIC'
  });
  
  const [http2Enabled, setHttp2Enabled] = useState(true);
  const [http3Status, setHttp3Status] = useState<ConnectionStatus>('DISABLED');
  
  // TLS Configuration
  const [tlsVersion, setTlsVersion] = useState<'TLS 1.2' | 'TLS 1.3'>('TLS 1.3');
  const [echEnabled, setEchEnabled] = useState(false);
  const [echType, setEchType] = useState<'standard' | 'grease'>('standard');
  const [cipherSuites, setCipherSuites] = useState([
    { id: 'TLS_AES_128_GCM_SHA256', name: 'AES_128_GCM_SHA256', value: 4865, enabled: true },
    { id: 'TLS_AES_256_GCM_SHA384', name: 'AES_256_GCM_SHA384', value: 4866, enabled: true },
    { id: 'TLS_CHACHA20_POLY1305_SHA256', name: 'CHACHA20_POLY1305', value: 4867, enabled: true },
    { id: 'TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256', name: 'ECDHE_ECDSA_AES_128_GCM', value: 49195, enabled: false },
    { id: 'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256', name: 'ECDHE_RSA_AES_128_GCM', value: 49199, enabled: false },
    { id: 'TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384', name: 'ECDHE_RSA_AES_256_GCM', value: 49200, enabled: false },
    { id: 'TLS_RSA_WITH_AES_128_GCM_SHA256', name: 'RSA_AES_128_GCM', value: 156, enabled: false },
  ]);

  // Fingerprint State
  const [ja3Spoofing, setJa3Spoofing] = useState(false);
  const [ja4Enabled, setJa4Enabled] = useState(true);
  const [customJa3, setCustomJa3] = useState('771,4865-4866-4867-49195-49199-49200-156,0-11-10-35-16-5-13-18-51-45-43-27-17513,29-23-24,0');
  const [fingerprints, setFingerprints] = useState({
      ja3: '',
      ja3n: '',
      ja4: '',
      ja4o: ''
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  // Helper: Pseudo-MD5 for simulation
  const generatePseudoHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    const hex = Math.abs(hash).toString(16);
    return (hex + hex + hex + hex + hex).substring(0, 32);
  };

  // Helper: Get Active Extensions List
  const getExtensionsList = () => {
    const alpnVal = http3Config.enabled ? "h3" : http2Enabled ? "h2, http/1.1" : "http/1.1";
    // Extensions in Order as Received
    const extensions = [
        { id: 0, name: "server_name" },
        { id: 23, name: "extended_master_secret" },
        { id: 65281, name: "renegotiation_info" },
        { id: 10, name: "supported_groups" },
        { id: 11, name: "ec_point_formats" },
        { id: 35, name: "session_ticket" },
        { id: 16, name: "application_layer_protocol_negotiation", detail: alpnVal },
        { id: 5, name: "status_request" },
        { id: 13, name: "signature_algorithms" },
        { id: 18, name: "signed_certificate_timestamp" },
        { id: 51, name: "key_share" },
        { id: 45, name: "psk_key_exchange_modes" },
        { id: 43, name: "supported_versions" },
        { id: 27, name: "compress_certificate" }
    ];
    // Inject ECH if enabled (GREASE or standard ID)
    if (echEnabled) {
        const id = echType === 'standard' ? 65037 : 51914; // 0xFE0D vs GREASE
        const detail = echType === 'standard' ? "Active (0xFE0D)" : "GREASE (0xcaca)";
        extensions.splice(2, 0, { id, name: "encrypted_client_hello", detail });
    }
    // Inject QUIC transport params if enabled
    if (http3Config.enabled) extensions.push({ id: 65445, name: "quic_transport_parameters" });
    
    return extensions;
  };

  // Helper: Generate JA4 style hash
  const generateJA4 = () => {
      // Protocol: t = TCP, q = QUIC
      const proto = http3Config.enabled ? 'q' : 't';
      // Version: 13 = TLS 1.3, 12 = TLS 1.2
      const ver = tlsVersion === 'TLS 1.3' ? '13' : '12';
      // Destination: d = domain, i = ip
      const dest = 'd';
      // Count ciphers and extensions (mock counts)
      const cipherCount = cipherSuites.filter(c => c.enabled).length;
      
      const activeExtensions = getExtensionsList();
      const extCount = activeExtensions.length;
      
      const alpn = http3Config.enabled ? 'h3' : http2Enabled ? 'h2' : 'h1';
      
      const ja4_a = `${proto}${ver}${dest}${cipherCount.toString().padStart(2,'0')}${extCount.toString().padStart(2,'0')}${alpn}`;
      const ja4_b = generatePseudoHash(cipherSuites.filter(c=>c.enabled).map(c=>c.value).join('')).substring(0, 12);
      const ja4_c = generatePseudoHash("extensions_order_mock").substring(0, 12);
      
      return `${ja4_a}_${ja4_b}_${ja4_c}`;
  };

  // Helper: Construct JA3 String
  const constructJA3String = () => {
    const version = tlsVersion === 'TLS 1.3' ? 772 : 771;
    const ciphers = cipherSuites.filter(c => c.enabled).map(c => c.value).join('-');
    const extensions = "0-11-10-35-16-5-13-18-51-45-43-27"; 
    const curves = "29-23-24"; 
    const formats = "0"; 
    return `${version},${ciphers},${extensions},${curves},${formats}`;
  };

  // Effect: Update Fingerprints
  useEffect(() => {
    const rawJa3 = constructJA3String();
    const ja3Hash = ja3Spoofing ? generatePseudoHash(customJa3) : generatePseudoHash(rawJa3);
    const ja4Str = ja4Enabled ? generateJA4() : "Disabled";
    const ja4oStr = ja4Enabled ? `${ja4Str}_${DEST_IP}_${DEST_PORT}` : "Disabled";
    
    setFingerprints({
        ja3: ja3Hash,
        ja3n: generatePseudoHash(ja3Hash + "_normalized"), // Simulation
        ja4: ja4Str,
        ja4o: ja4oStr
    });
  }, [cipherSuites, tlsVersion, ja3Spoofing, customJa3, http3Config.enabled, http2Enabled, echEnabled, echType, ja4Enabled]);


  // Simulate Network Stack Logs
  useEffect(() => {
    let timeoutIds: number[] = [];
    setLogs([]); // Clear logs on config change

    // Reset status based on enabled state
    if (!http3Config.enabled) {
      setHttp3Status('DISABLED');
    } else {
      setHttp3Status('CONNECTING');
    }

    const baseSequence = [
      "Initialized Network Stack (Harmonika/NetStack)",
      "Loading Trusted Root Certificates (NSS Store)...",
      "Resolving host: www.google.com via DoH (Cloudflare)",
    ];

    // Determine effective TLS version (QUIC requires TLS 1.3)
    const effectiveTlsVersion = http3Config.enabled ? 'TLS 1.3' : tlsVersion;

    if (http3Config.enabled) {
        baseSequence.push(`Attempting QUIC handshake on UDP:${DEST_PORT}...`);
        baseSequence.push(`[QUIC] Init Congestion Controller: ${http3Config.congestionControl}`);
    } else {
        baseSequence.push(`Connecting to ${DEST_IP}:${DEST_PORT} (TCP)...`);
    }

    // ECH Logic
    if (echEnabled) {
        const typeLabel = echType === 'standard' ? "Standard" : "GREASE";
        baseSequence.push(`[TLS] Encrypted Client Hello (ECH) Active [${typeLabel}]`);
        baseSequence.push("[TLS] Generating ClientHelloOuter (Public Metadata)");
        baseSequence.push("[TLS] Generating ClientHelloInner (Encrypted Handshake)");
    } else {
        baseSequence.push(`[TLS] ClientHello Generated (${effectiveTlsVersion})`);
    }

    // Extensions List
    const activeExtensions = getExtensionsList();

    baseSequence.push(`[TLS] Supported Extensions (Ordered):`);
    activeExtensions.forEach((ext, i) => {
         baseSequence.push(`      ${i+1}. ${ext.name} (${ext.id}) ${ext.detail ? `[${ext.detail}]` : ''}`);
    });
    
    // JA3 Log
    const ja3Label = ja3Spoofing ? "Spoofed" : "Calculated";
    baseSequence.push(`[TLS] JA3 Hash: ${fingerprints.ja3} (${ja3Label})`);
    if (ja4Enabled) {
        baseSequence.push(`[TLS] JA4_o Hash: ${fingerprints.ja4o}`);
    }

    // Cipher Suites Log
    const activeSuites = cipherSuites.filter(c => c.enabled).map(c => c.name);
    if (activeSuites.length > 0) {
        baseSequence.push(`[TLS] Cipher Suites (${activeSuites.length}):`);
        baseSequence.push(`      ${activeSuites.join(', ')}`);
    } else {
        baseSequence.push(`[TLS] Warning: No valid cipher suites enabled!`);
    }

    if (http3Config.enabled && tlsVersion === 'TLS 1.2') {
         baseSequence.push("[TLS] Notice: Upgrading to TLS 1.3 (Required by QUIC)");
    }

    baseSequence.push(`[TLS] ServerHello Received (${effectiveTlsVersion})`);
    
    if (http3Config.enabled) {
         if (http3Config.zeroRtt) {
             baseSequence.push("[HTTP/3] 0-RTT Handshake Successful (Early Data Accepted)");
         } else {
             baseSequence.push("[HTTP/3] 1-RTT Handshake Completed");
         }
         baseSequence.push("[HTTP/3] QUIC Connection Established (ALPN: h3)");
         
         const migrationStatus = http3Config.connectionMigration ? "Enabled" : "Disabled";
         baseSequence.push(`[HTTP/3] New Connection ID: ${Math.random().toString(36).substring(2, 10)}... (Migration: ${migrationStatus})`);
         
         baseSequence.push("[HTTP/3] Stream ID 0 opened for GET /");
    } else if (http2Enabled) {
         baseSequence.push("[TLS] Handshake Completed (ALPN: h2)");
         baseSequence.push("[HTTP/2] Connection Established (Multiplexing Active)");
         baseSequence.push("[HTTP/2] Stream ID 1 opened for GET /");
    } else {
         baseSequence.push("[TLS] Handshake Completed (ALPN: http/1.1)");
         baseSequence.push("[HTTP/1.1] Connection Established (Keep-Alive)");
         baseSequence.push("[HTTP/1.1] GET / HTTP/1.1");
    }
    
    baseSequence.push("Ready for Requests");

    // Calculate when connection is established for status update
    const establishedIndex = baseSequence.findIndex(log => 
      log.includes("Connection Established") || log.includes("Handshake Successful")
    );

    baseSequence.forEach((log, index) => {
      const id = window.setTimeout(() => {
        setLogs(prev => {
             const newLogs = [...prev, `[${new Date().toLocaleTimeString().split(' ')[0]}] ${log}`];
             return newLogs.slice(-100); // Keep last 100 logs
        });
        
        // Update status when the connection established log appears
        if (http3Config.enabled && index === establishedIndex) {
          setHttp3Status('ESTABLISHED');
        }

        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }, index * 400); // Faster simulation
      timeoutIds.push(id);
    });

    return () => timeoutIds.forEach(window.clearTimeout);
  }, [http3Config, http2Enabled, tlsVersion, cipherSuites, ja3Spoofing, fingerprints.ja3, echEnabled, echType, fingerprints.ja4o, fingerprints.ja4, customJa3, ja4Enabled]);

  const updateHttp3Config = (key: keyof typeof http3Config, value: any) => {
      setHttp3Config(prev => ({...prev, [key]: value}));
  };

  const toggleCipherSuite = (id: string) => {
      setCipherSuites(prev => prev.map(suite => 
          suite.id === id ? { ...suite, enabled: !suite.enabled } : suite
      ));
  };

  const moveCipher = (index: number, direction: 'up' | 'down') => {
      if (direction === 'up' && index === 0) return;
      if (direction === 'down' && index === cipherSuites.length - 1) return;
      
      const newSuites = [...cipherSuites];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newSuites[index], newSuites[targetIndex]] = [newSuites[targetIndex], newSuites[index]];
      setCipherSuites(newSuites);
  };

  const selectAllCiphers = () => {
    setCipherSuites(prev => prev.map(suite => ({ ...suite, enabled: true })));
  };

  const deselectAllCiphers = () => {
    setCipherSuites(prev => prev.map(suite => ({ ...suite, enabled: false })));
  };

  const getStatusColor = (status: ConnectionStatus) => {
    switch (status) {
      case 'ESTABLISHED': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'CONNECTING': return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      default: return 'text-slate-500 border-slate-700 bg-slate-800';
    }
  };

  const getStatusIndicator = (status: ConnectionStatus) => {
    switch (status) {
      case 'ESTABLISHED': return <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"></div>;
      case 'CONNECTING': return <div className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></div>;
      default: return <div className="w-2 h-2 rounded-full bg-slate-600"></div>;
    }
  };

  const currentExtensions = getExtensionsList();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-2xl font-light text-slate-100">Network Stack Monitor</h2>
          <p className="text-sm text-slate-400 mt-1">Real-time status of HTTP protocols, TLS handshake, and Secure Storage.</p>
        </div>
        <button 
            onClick={() => setLogs([])}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded transition-colors border border-slate-700"
        >
          Clear Logs
        </button>
      </div>

      {/* Configuration Panel */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg mb-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center">
              <span className="mr-2"><Icons.Edit /></span> Network Configuration
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6">
              {/* Left Column: Protocols */}
              <div className="space-y-4">
                 <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-800 pb-1">Protocols</h4>
                 
                 {/* HTTP/3 Config Section */}
                 <div className="space-y-3">
                      <label className="flex items-center cursor-pointer group">
                          <div className="relative">
                              <input 
                                type="checkbox" 
                                checked={http3Config.enabled} 
                                onChange={(e) => updateHttp3Config('enabled', e.target.checked)}
                                className="sr-only" 
                              />
                              <div className={`block w-10 h-6 rounded-full transition-colors ${http3Config.enabled ? 'bg-orange-500/20' : 'bg-slate-700'}`}></div>
                              <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${http3Config.enabled ? 'translate-x-4 bg-orange-400' : 'bg-slate-400'}`}></div>
                          </div>
                          <span className={`ml-3 text-sm font-medium ${http3Config.enabled ? 'text-orange-400' : 'text-slate-500'}`}>HTTP/3 (QUIC)</span>
                      </label>
                      
                      {http3Config.enabled && (
                          <div className="pl-12 space-y-3 animate-in slide-in-from-left-2 fade-in duration-200">
                              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                <label className="flex items-center space-x-2 text-xs text-slate-400 cursor-pointer hover:text-slate-300">
                                    <input 
                                      type="checkbox"
                                      checked={http3Config.zeroRtt}
                                      onChange={(e) => updateHttp3Config('zeroRtt', e.target.checked)}
                                      className="rounded border-slate-700 bg-slate-800 text-orange-500 focus:ring-orange-500/50"
                                    />
                                    <span>0-RTT Handshake</span>
                                </label>
                                
                                <label className="flex items-center space-x-2 text-xs text-slate-400 cursor-pointer hover:text-slate-300">
                                    <input 
                                      type="checkbox"
                                      checked={http3Config.connectionMigration}
                                      onChange={(e) => updateHttp3Config('connectionMigration', e.target.checked)}
                                      className="rounded border-slate-700 bg-slate-800 text-orange-500 focus:ring-orange-500/50"
                                    />
                                    <span>Conn. Migration</span>
                                </label>
                              </div>

                              <div className="flex items-center space-x-2">
                                  <span className="text-xs text-slate-500">Congestion:</span>
                                  <select 
                                    value={http3Config.congestionControl}
                                    onChange={(e) => updateHttp3Config('congestionControl', e.target.value)}
                                    className="bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 px-2 py-1 focus:border-orange-500 outline-none w-32"
                                  >
                                      <option value="BBRv2">BBRv2 (Google)</option>
                                      <option value="CUBIC">CUBIC (Standard)</option>
                                  </select>
                              </div>
                          </div>
                      )}
                 </div>

                 <div className="w-full h-px bg-slate-800"></div>

                 {/* HTTP/2 Config Section */}
                 <div>
                      <label className="flex items-center cursor-pointer group">
                          <div className="relative">
                              <input 
                                type="checkbox" 
                                checked={http2Enabled} 
                                onChange={(e) => setHttp2Enabled(e.target.checked)}
                                className="sr-only" 
                              />
                              <div className={`block w-10 h-6 rounded-full transition-colors ${http2Enabled ? 'bg-purple-500/20' : 'bg-slate-700'}`}></div>
                              <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${http2Enabled ? 'translate-x-4 bg-purple-400' : 'bg-slate-400'}`}></div>
                          </div>
                          <span className={`ml-3 text-sm font-medium ${http2Enabled ? 'text-purple-400' : 'text-slate-500'}`}>HTTP/2</span>
                      </label>
                 </div>
              </div>

              {/* Right Column: TLS Settings */}
              <div className="space-y-4">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-800 pb-1">TLS / Fingerprint</h4>
                  
                  <div className="flex items-center justify-between">
                     <label className="text-sm font-medium text-slate-400">TLS Version</label>
                     <select 
                        value={tlsVersion}
                        onChange={(e) => setTlsVersion(e.target.value as any)}
                        className="bg-slate-950 border border-slate-700 rounded text-xs text-primary-400 px-2 py-1 focus:border-primary-500 outline-none"
                     >
                        <option value="TLS 1.3">TLS 1.3 (Recommended)</option>
                        <option value="TLS 1.2">TLS 1.2 (Legacy)</option>
                     </select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-slate-400" title="Encrypted Client Hello">ECH Support</label>
                        <label className="flex items-center cursor-pointer group">
                            <div className="relative">
                                <input 
                                    type="checkbox" 
                                    checked={echEnabled} 
                                    onChange={(e) => setEchEnabled(e.target.checked)}
                                    className="sr-only" 
                                />
                                <div className={`block w-8 h-4 rounded-full transition-colors ${echEnabled ? 'bg-emerald-500/20' : 'bg-slate-700'}`}></div>
                                <div className={`dot absolute left-0.5 top-0.5 bg-white w-3 h-3 rounded-full transition-transform ${echEnabled ? 'translate-x-4 bg-emerald-400' : 'bg-slate-400'}`}></div>
                            </div>
                        </label>
                    </div>
                    {echEnabled && (
                         <div className="flex items-center justify-between pl-2 animate-in slide-in-from-top-1 fade-in">
                             <span className="text-xs text-slate-500">ECH Config:</span>
                             <select 
                                value={echType}
                                onChange={(e) => setEchType(e.target.value as any)}
                                className="bg-slate-950 border border-slate-700 rounded text-[10px] text-slate-300 px-2 py-1 outline-none focus:border-emerald-500"
                             >
                                 <option value="standard">Standard (0xFE0D)</option>
                                 <option value="grease">GREASE (0xcaca)</option>
                             </select>
                         </div>
                    )}
                  </div>

                  {/* Fingerprint Stats */}
                  <div className="bg-slate-800/50 p-3 rounded border border-slate-800">
                    <div className="flex justify-between items-center mb-2">
                       <label className="text-xs font-medium text-slate-400">Fingerprints</label>
                       <div className="flex items-center space-x-3">
                           <label className="flex items-center space-x-1 cursor-pointer" title="Generate JA4/JA4+ Fingerprints">
                                <input type="checkbox" checked={ja4Enabled} onChange={(e) => setJa4Enabled(e.target.checked)} className="rounded border-slate-700 bg-slate-800 text-primary-500 text-[10px]" />
                                <span className="text-[9px] text-slate-500">Compute JA4+</span>
                           </label>
                           <label className="flex items-center cursor-pointer space-x-1">
                              <span className={`text-[10px] ${ja3Spoofing ? 'text-primary-400' : 'text-slate-600'}`}>Spoof</span>
                              <div className="relative">
                                  <input 
                                    type="checkbox" 
                                    checked={ja3Spoofing} 
                                    onChange={(e) => setJa3Spoofing(e.target.checked)}
                                    className="sr-only" 
                                  />
                                  <div className={`block w-6 h-3 rounded-full transition-colors ${ja3Spoofing ? 'bg-primary-500/20' : 'bg-slate-700'}`}></div>
                                  <div className={`absolute left-0.5 top-0.5 bg-white w-2 h-2 rounded-full transition-transform ${ja3Spoofing ? 'translate-x-3 bg-primary-400' : 'bg-slate-400'}`}></div>
                              </div>
                           </label>
                       </div>
                    </div>
                    
                    {ja3Spoofing && (
                        <div className="mb-2 animate-in fade-in slide-in-from-top-1">
                             <input 
                                type="text"
                                value={customJa3}
                                onChange={(e) => setCustomJa3(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded text-[10px] font-mono text-slate-300 px-2 py-1 outline-none focus:border-primary-500"
                                placeholder="Custom JA3 String (771,4865-4866...)"
                             />
                        </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                        <div className="flex flex-col">
                            <span className="text-slate-500">JA3</span>
                            <span className="text-emerald-400 truncate">{fingerprints.ja3.substring(0, 16)}...</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-slate-500">JA3_n</span>
                            <span className="text-emerald-400 truncate">{fingerprints.ja3n.substring(0, 16)}...</span>
                        </div>
                        <div className="flex flex-col col-span-2 mt-1 pt-1 border-t border-slate-700/50">
                            <div className="flex justify-between">
                                <span className="text-slate-500">JA4</span>
                                <span className={`text-orange-300 ${!ja4Enabled && 'opacity-50 italic'}`}>{fingerprints.ja4}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">JA4_o</span>
                                <span className={`text-orange-300/70 ${!ja4Enabled && 'opacity-50 italic'}`}>{fingerprints.ja4o}</span>
                            </div>
                        </div>
                    </div>
                    
                    {/* Handshake Simulation Details */}
                    <div className="mt-3 pt-3 border-t border-slate-700/50">
                       <div className="text-[10px] font-semibold text-slate-500 uppercase mb-2">Handshake Simulation</div>
                       <div className="space-y-1 text-[10px] font-mono">
                           <div className="flex justify-between">
                               <span className="text-slate-400">ALPN</span>
                               <span className="text-emerald-400">{http3Config.enabled ? "h3" : http2Enabled ? "h2, http/1.1" : "http/1.1"}</span>
                           </div>
                           <div className="flex justify-between">
                               <span className="text-slate-400">ECH</span>
                               <span className={echEnabled ? "text-emerald-400" : "text-slate-600"}>{echEnabled ? `Enabled (${echType === 'standard' ? '0xFE0D' : 'GREASE'})` : "Disabled"}</span>
                           </div>
                       </div>
                       
                       <div className="mt-2">
                           <div className="text-[10px] text-slate-500 mb-1">Extensions (Ordered)</div>
                           <div className="h-20 overflow-y-auto custom-scrollbar bg-slate-900/50 rounded border border-slate-800 p-1 space-y-0.5">
                               {currentExtensions.map((ext, idx) => (
                                   <div key={ext.id} className="flex justify-between text-[9px] text-slate-400 px-1 hover:bg-slate-800/50 rounded">
                                       <span className="truncate max-w-[150px]">{idx+1}. {ext.name}</span>
                                       <span className="text-slate-600">({ext.id})</span>
                                   </div>
                               ))}
                           </div>
                       </div>
                    </div>
                  </div>
                  
                  <div>
                      <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-medium text-slate-500 block">Cipher Suites (Ordered)</label>
                          <div className="flex space-x-2">
                             <button onClick={selectAllCiphers} className="text-[10px] text-primary-400 hover:text-primary-300 transition-colors">All</button>
                             <span className="text-[10px] text-slate-700">|</span>
                             <button onClick={deselectAllCiphers} className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors">None</button>
                          </div>
                      </div>
                      <div className="space-y-1 bg-slate-950/50 p-2 rounded border border-slate-800 max-h-[140px] overflow-y-auto custom-scrollbar">
                          {cipherSuites.map((suite, index) => (
                              <div key={suite.id} className="flex items-center justify-between group hover:bg-slate-900/50 p-1 rounded transition-colors">
                                  <label className="flex items-center space-x-2 cursor-pointer flex-1">
                                      <input 
                                        type="checkbox"
                                        checked={suite.enabled}
                                        onChange={() => toggleCipherSuite(suite.id)}
                                        className="rounded border-slate-700 bg-slate-800 text-primary-500 focus:ring-primary-500/50"
                                      />
                                      <span className={`text-[10px] font-mono transition-colors ${suite.enabled ? 'text-slate-300' : 'text-slate-600'}`}>
                                          {suite.name}
                                      </span>
                                  </label>
                                  <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button onClick={() => moveCipher(index, 'up')} className="text-slate-500 hover:text-white text-[8px]">▲</button>
                                      <button onClick={() => moveCipher(index, 'down')} className="text-slate-500 hover:text-white text-[8px]">▼</button>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
          
          {/* Status Indicator Bar */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">HTTP/3 Status</span>
            <div className={`flex items-center px-3 py-1 rounded border text-xs font-mono font-medium transition-colors duration-300 ${getStatusColor(http3Status)}`}>
              <span className="mr-2 flex items-center justify-center">{getStatusIndicator(http3Status)}</span>
              {http3Status}
            </div>
          </div>
      </div>

      {/* Protocol Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between">
           <div className="flex items-center">
             <div className="p-2 bg-blue-500/10 text-blue-400 rounded mr-3"><Icons.Globe /></div>
             <div>
               <div className="text-sm font-bold text-slate-200">HTTP/1.1</div>
               <div className="text-xs text-slate-500">Legacy Fallback</div>
             </div>
           </div>
           <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">ACTIVE</span>
        </div>

        <div className={`bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between transition-opacity ${http2Enabled ? 'opacity-100' : 'opacity-60'}`}>
           <div className="flex items-center">
             <div className={`p-2 rounded mr-3 ${http2Enabled ? 'bg-purple-500/10 text-purple-400' : 'bg-slate-800 text-slate-500'}`}><Icons.Zap /></div>
             <div>
               <div className="text-sm font-bold text-slate-200">HTTP/2</div>
               <div className="text-xs text-slate-500">Multiplexing</div>
             </div>
           </div>
           {http2Enabled ? (
             <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">ACTIVE</span>
           ) : (
             <span className="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-400 border border-slate-600">DISABLED</span>
           )}
        </div>

        <div className={`bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between transition-opacity ${http3Config.enabled ? 'opacity-100' : 'opacity-60'}`}>
           <div className="flex items-center">
             <div className={`p-2 rounded mr-3 ${http3Config.enabled ? 'bg-orange-500/10 text-orange-400' : 'bg-slate-800 text-slate-500'}`}><Icons.Server /></div>
             <div>
               <div className="text-sm font-bold text-slate-200">HTTP/3 (QUIC)</div>
               <div className="text-xs text-slate-500 flex flex-col">
                   <span>UDP Transport</span>
                   {http3Config.enabled && <span className="text-[10px] text-orange-400/80">{http3Config.congestionControl}</span>}
               </div>
             </div>
           </div>
           {http3Config.enabled ? (
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">ACTIVE</span>
           ) : (
              <span className="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-400 border border-slate-600">DISABLED</span>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* TLS Handshake Log */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col h-[350px]">
          <div className="p-3 border-b border-slate-800 bg-slate-850 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center">
              <span className="mr-2 text-primary-400"><Icons.Lock /></span> Network & TLS Activity
            </h3>
            <span className="text-xs text-slate-500 font-mono">
                {http3Config.enabled ? "Proto: QUIC/UDP" : http2Enabled ? "Proto: H2/TCP" : "Proto: H1/TCP"}
            </span>
          </div>
          <div ref={scrollRef} className="flex-1 p-4 font-mono text-xs space-y-2 overflow-y-auto text-slate-400 scroll-smooth">
            {logs.map((log, i) => (
              <div key={i} className="border-l-2 border-slate-700 pl-2 hover:bg-slate-800/50 py-0.5 rounded-r transition-colors animate-in fade-in slide-in-from-left-2 duration-200">
                <span className={
                    log.includes("HTTP/3") ? "text-orange-300" : 
                    log.includes("HTTP/2") ? "text-purple-300" :
                    log.includes("TLS") ? "text-primary-300" : 
                    "text-slate-400"
                }>
                  {log}
                </span>
              </div>
            ))}
            {logs.length === 0 && <span className="text-slate-600 italic">Initializing network stack...</span>}
          </div>
        </div>

        {/* Cookie Jar */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col h-[350px]">
           <div className="p-3 border-b border-slate-800 bg-slate-850 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center">
              <span className="mr-2 text-orange-400"><Icons.Code /></span> Cookie Jar
            </h3>
            <span className="text-xs text-slate-500">3 Stored Items</span>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/50 text-slate-400 font-medium">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Domain</th>
                  <th className="p-3 text-center">Secure</th>
                  <th className="p-3 text-center">SameSite</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {MOCK_COOKIES.map(cookie => (
                  <tr key={cookie.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-3 font-mono text-slate-300 max-w-[120px] truncate" title={cookie.value}>{cookie.name}</td>
                    <td className="p-3 text-slate-400">{cookie.domain}</td>
                    <td className="p-3 text-center">
                      {cookie.secure ? 
                        <span className="text-emerald-400">Yes</span> : 
                        <span className="text-red-400">No</span>
                      }
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-1.5 py-0.5 rounded border ${
                        cookie.sameSite === 'Strict' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                        cookie.sameSite === 'Lax' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                        'bg-slate-700/30 border-slate-700 text-slate-400'
                      }`}>
                        {cookie.sameSite}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
