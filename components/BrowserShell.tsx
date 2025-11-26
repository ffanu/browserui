
import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../constants';
import { BrowserTab } from '../types';

const BLOCKED_DOMAINS = [
    // 'google.com', 'www.google.com', 
    'facebook.com', 'www.facebook.com',
    'twitter.com', 'x.com', 
    'instagram.com', 
    'netflix.com',
    'reddit.com',
    'linkedin.com',
    'github.com',
    'web.whatsapp.com' // WhatsApp Web is strictly blocked in iframes
];

const PROXY_PROVIDERS = [
    { id: 'corsproxy', name: 'CORSProxy.io (Fast)', url: 'https://corsproxy.io/?' },
    { id: 'allorigins', name: 'AllOrigins (Compatible)', url: 'https://api.allorigins.win/raw?url=' },
    { id: 'thingproxy', name: 'ThingProxy (Backup)', url: 'https://thingproxy.freeboard.io/fetch/' },
    { id: 'custom', name: 'Custom Proxy...', url: '' }
];

const BlockedErrorState = ({ onRetryProxy, onSwitchBing, onProceedAnyway, onSwitchToCloud, blockedUrl }: { onRetryProxy: () => void, onSwitchBing: () => void, onProceedAnyway: () => void, onSwitchToCloud: () => void, blockedUrl: string }) => (
    <div className="flex flex-col items-center justify-center h-full bg-slate-50 text-slate-800 p-8 animate-in fade-in zoom-in duration-300">
        <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-6 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
        </div>
        <h2 className="text-xl font-bold mb-2 text-slate-900">Connection Refused by Destination</h2>
        <div className="bg-red-50 border border-red-100 p-3 rounded text-xs font-mono text-red-600 mb-6 max-w-lg text-center">
            Refused to display '{blockedUrl}' in a frame because it set 'X-Frame-Options' to 'sameorigin'.
        </div>
        <p className="text-sm text-slate-600 max-w-md text-center mb-6 leading-relaxed">
            The target server (e.g., WhatsApp, Admin Panel) strictly forbids standard embedding. 
            <br/><br/>
            <strong>Recommended:</strong> Switch to <b>Cloud Engine (Chromedriver)</b> to render this page in a real browser instance.
        </p>
        
        <div className="flex space-x-4">
             <button onClick={onSwitchToCloud} className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white border border-primary-600 shadow-lg shadow-primary-500/20 rounded-lg text-sm font-medium transition-all flex items-center">
                <span className="mr-2"><Icons.Cloud /></span>
                Use Cloud Chromedriver
            </button>
            <button onClick={onRetryProxy} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-medium transition-all shadow-sm flex items-center">
                <span className="mr-2"><Icons.Wifi /></span>
                Try Proxy Tunnel
            </button>
        </div>
        <button onClick={onProceedAnyway} className="mt-6 text-xs text-slate-400 hover:text-red-500 underline">
            Proceed anyway (Unsafe / May be blank)
        </button>
    </div>
);

// Cloud/Chromedriver View Component
const CloudBrowserView = ({ url, status }: { url: string, status: string }) => {
    return (
        <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Grid */}
            <div className="absolute inset-0 opacity-10" 
                style={{ backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
            </div>
            
            <div className="z-10 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl p-6 max-w-lg w-full">
                <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-4">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded flex items-center justify-center">
                            <Icons.Server />
                        </div>
                        <div>
                            <h3 className="text-lg font-light text-white">Cloud Engine Active</h3>
                            <p className="text-xs text-slate-400">Chromedriver (Headless) • Session #8921</p>
                        </div>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>

                <div className="space-y-4 font-mono text-xs">
                    <div className="flex justify-between">
                        <span className="text-slate-500">Target URL:</span>
                        <span className="text-primary-400 truncate max-w-[250px]">{url}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-slate-500">Protocol:</span>
                        <span className="text-slate-300">CDP (Chrome DevTools Protocol)</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-slate-500">Status:</span>
                        <span className="text-emerald-400">{status}</span>
                    </div>
                    
                    <div className="bg-black/50 rounded p-3 border border-slate-800 h-32 overflow-y-auto custom-scrollbar space-y-1">
                        <div className="text-slate-500">[system] initializing chromedriver 120.0.6099...</div>
                        <div className="text-slate-500">[driver] connecting to ws://127.0.0.1:9222...</div>
                        <div className="text-emerald-500">[success] session established</div>
                        <div className="text-slate-400">&gt; NavigateTo("{url}")</div>
                        <div className="text-slate-400">&gt; Waiting for selector "body"...</div>
                        <div className="text-emerald-500">[success] DOM Content Loaded</div>
                        <div className="text-yellow-500">[warn] X-Frame-Options ignored (Headless Mode)</div>
                        {url.includes('whatsapp') && <div className="text-blue-400">[app] WhatsApp Web detected. Injecting QR hook...</div>}
                    </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex justify-center">
                     <div className="text-center">
                         <div className="text-slate-500 text-xs mb-2">Remote View Stream</div>
                         <div className="w-64 h-32 bg-slate-800 rounded flex items-center justify-center border border-slate-700 relative">
                             {/* Mock Screenshot */}
                             <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
                                 <Icons.Globe />
                             </div>
                             <span className="text-xs text-slate-400">
                                 [Live VNC Stream Placeholder]
                                 <br/>
                                 {url.includes('whatsapp') ? 'QR Code Ready' : 'Admin Panel Loaded'}
                             </span>
                         </div>
                     </div>
                </div>
            </div>
        </div>
    );
};

export const BrowserShell: React.FC = () => {
  const [tabs, setTabs] = useState<BrowserTab[]>([
    { 
        id: '1', 
        title: 'Harmonik Admin', 
        url: 'https://harmonik.topsetting.com:973/rad-admin', 
        active: true, 
        securityState: 'mixed', 
        isLoading: false,
        history: ['https://harmonik.topsetting.com:973/rad-admin'],
        currentIndex: 0
    },
    { 
        id: '2', 
        title: 'Google', 
        url: 'https://www.google.com/webhp?igu=1',
        active: false, 
        securityState: 'secure', 
        isLoading: false,
        history: ['https://www.google.com/webhp?igu=1'],
        currentIndex: 0
    }
  ]);

  const [urlInput, setUrlInput] = useState('');
  const [proxyEnabled, setProxyEnabled] = useState(false);
  const [activeProxyProvider, setActiveProxyProvider] = useState(PROXY_PROVIDERS[0]);
  const [customProxyPrefix, setCustomProxyPrefix] = useState('');
  const [showBlockedError, setShowBlockedError] = useState(false);
  
  // New State for Engine Mode
  const [engineMode, setEngineMode] = useState<'iframe' | 'cloud'>('iframe');
  
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const activeTab = tabs.find(t => t.active);

  // Sync Input with Active Tab
  useEffect(() => {
    if (activeTab) {
        let cleanUrl = activeTab.url;
        PROXY_PROVIDERS.forEach(provider => {
            const prefix = provider.id === 'custom' ? customProxyPrefix : provider.url;
            if (prefix && cleanUrl.startsWith(prefix)) {
                cleanUrl = cleanUrl.replace(prefix, '');
                try { cleanUrl = decodeURIComponent(cleanUrl); } catch (e) {}
            }
        });
        if (cleanUrl.includes('google.com')) {
            cleanUrl = cleanUrl.replace('?igu=1', '').replace('&igu=1', '');
            cleanUrl = cleanUrl.replace('/webhp', '');
        }
        setUrlInput(cleanUrl);
        
        // Auto-detect blocked domains for Iframe mode
        if (engineMode === 'iframe') {
            const domainMatch = BLOCKED_DOMAINS.some(domain => cleanUrl.includes(domain));
            if (domainMatch && !proxyEnabled) {
                 setShowBlockedError(true);
            } else {
                 setShowBlockedError(false);
            }
        } else {
            // Cloud mode bypasses all blocks
            setShowBlockedError(false);
        }
    }
  }, [activeTab?.id, activeTab?.url, customProxyPrefix, proxyEnabled, engineMode]);

  const handleTabClick = (id: string) => {
    setTabs(tabs.map(t => ({ ...t, active: t.id === id })));
    setShowBlockedError(false);
  };

  const updateActiveTab = (updates: Partial<BrowserTab>) => {
      setTabs(prev => prev.map(t => t.active ? { ...t, ...updates } : t));
  };

  const handleCloseTab = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newTabs = tabs.filter(t => t.id !== id);
    if (newTabs.length === 0) {
        newTabs.push({ 
            id: Date.now().toString(), 
            title: 'New Tab', 
            url: 'about:blank', 
            active: true, 
            securityState: 'secure', 
            isLoading: false,
            history: ['about:blank'],
            currentIndex: 0
        });
    } else if (activeTab?.id === id) {
        newTabs[newTabs.length - 1].active = true;
    }
    setTabs(newTabs);
  };

  const handleNewTab = () => {
    const newTab: BrowserTab = { 
        id: Date.now().toString(), 
        title: 'New Tab', 
        url: 'about:blank', 
        active: true, 
        securityState: 'secure', 
        isLoading: false,
        history: ['about:blank'],
        currentIndex: 0
    };
    setTabs([...tabs.map(t => ({...t, active: false})), newTab]);
    setShowBlockedError(false);
  };

  const navigateTo = (input: string, forceProxy = false, overrideProxyProvider?: typeof PROXY_PROVIDERS[0]) => {
      setShowBlockedError(false);
      let targetUrl = input.trim();
      let displayUrl = input.trim();
      const useProxy = forceProxy || proxyEnabled;
      const currentProvider = overrideProxyProvider || activeProxyProvider;
      const proxyUrlPrefix = currentProvider.id === 'custom' ? customProxyPrefix : currentProvider.url;

      const hasProtocol = targetUrl.startsWith('http://') || targetUrl.startsWith('https://');
      const isDomain = targetUrl.includes('.') && !targetUrl.includes(' ');
      
      if (!isDomain && !hasProtocol) {
          if (targetUrl === 'about:blank') {
              displayUrl = 'about:blank';
          } else {
              targetUrl = `https://www.google.com/search?igu=1&q=${encodeURIComponent(input)}`;
              displayUrl = `Search: ${input}`;
          }
      } else {
          if (!hasProtocol) {
             targetUrl = `https://${targetUrl}`;
          }
          displayUrl = targetUrl;
      }

      if (targetUrl.includes('google.com') && !targetUrl.includes('igu=1')) {
          if (targetUrl.includes('?')) targetUrl += '&igu=1';
          else targetUrl += '?igu=1';
      }
      
      const domainMatch = BLOCKED_DOMAINS.some(domain => targetUrl.includes(domain));
      if (domainMatch && !useProxy && engineMode === 'iframe') {
          setShowBlockedError(true);
      }

      let fetchUrl = targetUrl;
      
      if (useProxy && proxyUrlPrefix && !targetUrl.startsWith(proxyUrlPrefix) && engineMode === 'iframe') {
          PROXY_PROVIDERS.forEach(p => {
              const prefix = p.id === 'custom' ? customProxyPrefix : p.url;
              if (prefix && fetchUrl.startsWith(prefix)) {
                  fetchUrl = fetchUrl.replace(prefix, '');
                  try { fetchUrl = decodeURIComponent(fetchUrl); } catch(e){}
              }
          });
          fetchUrl = `${proxyUrlPrefix}${encodeURIComponent(fetchUrl)}`;
      }

      setTabs(prev => prev.map(t => {
          if (!t.active) return t;
          const newHistory = t.history.slice(0, t.currentIndex + 1);
          newHistory.push(fetchUrl);
          
          return {
              ...t,
              url: fetchUrl,
              title: displayUrl, 
              isLoading: true,
              history: newHistory,
              currentIndex: newHistory.length - 1
          };
      }));
      
      if (domainMatch && !useProxy && engineMode === 'iframe') {
          setUrlInput(displayUrl);
      }
  };

  const goBack = () => {
      if (!activeTab || activeTab.currentIndex <= 0) return;
      const newIndex = activeTab.currentIndex - 1;
      const newUrl = activeTab.history[newIndex];
      setTabs(prev => prev.map(t => t.id === activeTab.id ? { ...t, currentIndex: newIndex, url: newUrl, isLoading: true, title: newUrl } : t));
  };

  const goForward = () => {
      if (!activeTab || activeTab.currentIndex >= activeTab.history.length - 1) return;
      const newIndex = activeTab.currentIndex + 1;
      const newUrl = activeTab.history[newIndex];
      setTabs(prev => prev.map(t => t.id === activeTab.id ? { ...t, currentIndex: newIndex, url: newUrl, isLoading: true, title: newUrl } : t));
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      navigateTo(urlInput);
  };

  const handleReload = () => {
      if (iframeRef.current && engineMode === 'iframe') {
          updateActiveTab({ isLoading: true });
          iframeRef.current.src = iframeRef.current.src;
      }
      if (engineMode === 'cloud') {
          updateActiveTab({ isLoading: true });
          setTimeout(() => updateActiveTab({ isLoading: false }), 1000);
      }
  };

  const toggleProxy = () => {
      const newState = !proxyEnabled;
      setProxyEnabled(newState);
      if (activeTab && engineMode === 'iframe') {
          navigateTo(urlInput, newState);
      }
  };
  
  const changeProxyProvider = (providerId: string) => {
      const provider = PROXY_PROVIDERS.find(p => p.id === providerId) || PROXY_PROVIDERS[0];
      if (provider.id === 'custom') {
          const customUrl = prompt("Enter Custom Proxy Prefix (e.g., https://my-proxy.com/?url=):", customProxyPrefix);
          if (customUrl !== null) {
              setCustomProxyPrefix(customUrl);
              setActiveProxyProvider(provider);
              if (proxyEnabled && activeTab && engineMode === 'iframe') {
                  setTimeout(() => {
                      const target = urlInput;
                      let fetchUrl = target;
                       PROXY_PROVIDERS.forEach(p => {
                          const prefix = p.id === 'custom' ? customProxyPrefix : p.url;
                          if (prefix && fetchUrl.startsWith(prefix)) {
                              fetchUrl = fetchUrl.replace(prefix, '');
                              try { fetchUrl = decodeURIComponent(fetchUrl); } catch(e){}
                          }
                      });
                      const finalUrl = `${customUrl}${encodeURIComponent(fetchUrl)}`;
                      setTabs(prev => prev.map(t => {
                          if (!t.active) return t;
                          const newHistory = [...t.history];
                          newHistory[t.currentIndex] = finalUrl;
                          return { ...t, url: finalUrl, history: newHistory };
                      }));
                  }, 50);
              }
          }
      } else {
          setActiveProxyProvider(provider);
          if (proxyEnabled && activeTab && engineMode === 'iframe') {
              navigateTo(urlInput, true, provider);
          }
      }
  };

  const forceErrorState = () => {
      setShowBlockedError(true);
  };
  
  const handleProceedAnyway = () => {
      setShowBlockedError(false);
  };

  const canGoBack = activeTab && activeTab.currentIndex > 0;
  const canGoForward = activeTab && activeTab.currentIndex < activeTab.history.length - 1;

  // Render logic for the main viewport
  const renderViewport = () => {
      if (!activeTab) {
          return (
             <div className="flex flex-col items-center justify-center h-full text-slate-400">
                 <p>No Active Tab</p>
             </div>
          );
      }

      // CLOUD ENGINE MODE (Chromedriver Simulation)
      if (engineMode === 'cloud') {
          return (
              <CloudBrowserView 
                  url={activeTab.url} 
                  status={activeTab.isLoading ? 'Navigating...' : '200 OK (Cloud Render)'} 
              />
          );
      }

      // LOCAL IFRAME MODE
      if (showBlockedError) {
          return (
              <BlockedErrorState 
                  onRetryProxy={() => { setProxyEnabled(true); navigateTo(urlInput, true); }} 
                  onSwitchBing={() => navigateTo('bing.com', false)} 
                  onProceedAnyway={handleProceedAnyway}
                  onSwitchToCloud={() => setEngineMode('cloud')}
                  blockedUrl={urlInput.startsWith('http') ? urlInput : `https://${urlInput}`}
              />
          );
      }

      return (
          <iframe 
            ref={iframeRef}
            key={activeTab.id} 
            src={activeTab.url}
            className="w-full h-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-presentation"
            onLoad={() => updateActiveTab({ isLoading: false })}
            title="Browser Content"
          />
      );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-2xl relative">
      
      {/* Window Frame Header */}
      <div className="bg-slate-950 px-4 py-3 flex items-center justify-between border-b border-slate-800 select-none">
          <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 cursor-pointer transition-colors"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80 hover:bg-yellow-500 cursor-pointer transition-colors"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500/80 hover:bg-emerald-500 cursor-pointer transition-colors"></div>
          </div>
          <div className="text-xs text-slate-500 font-medium flex items-center">
            <span className="mr-2">Harmonika Engine</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                engineMode === 'cloud' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-primary-500/10 text-primary-400 border-primary-500/20'
            }`}>
                {engineMode === 'cloud' ? 'Remote Cloud' : 'Local Sandbox'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
              {/* Engine Switcher */}
              <button 
                onClick={() => setEngineMode('iframe')}
                className={`p-1.5 rounded transition-colors ${engineMode === 'iframe' ? 'bg-slate-800 text-primary-400' : 'text-slate-600 hover:text-slate-300'}`}
                title="Local Iframe Mode"
              >
                  <Icons.AppWindow />
              </button>
              <button 
                onClick={() => setEngineMode('cloud')}
                className={`p-1.5 rounded transition-colors ${engineMode === 'cloud' ? 'bg-slate-800 text-emerald-400' : 'text-slate-600 hover:text-slate-300'}`}
                title="Cloud Chromedriver Mode"
              >
                  <Icons.Server />
              </button>
          </div>
      </div>

      {/* Tab Strip */}
      <div className="flex items-center bg-slate-950 px-2 pt-2 border-b border-slate-800 space-x-1 overflow-x-auto custom-scrollbar">
          {tabs.map(tab => (
              <div 
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`group relative flex items-center min-w-[160px] max-w-[240px] h-9 px-3 rounded-t-lg cursor-pointer transition-colors text-xs select-none ${
                    tab.active ? 'bg-slate-800 text-slate-200 border-t border-x border-slate-700' : 'bg-transparent text-slate-500 hover:bg-slate-900 hover:text-slate-300'
                }`}
              >
                  <span className="mr-2 relative flex items-center justify-center w-4 h-4">
                      {tab.isLoading ? (
                          <span className="absolute inset-0 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></span>
                      ) : (
                          <Icons.Globe />
                      )}
                  </span>
                  <span className="flex-1 truncate">{tab.title}</span>
                  <button 
                    onClick={(e) => handleCloseTab(e, tab.id)}
                    className={`ml-2 p-0.5 rounded-full hover:bg-slate-700 ${tab.active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                  >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rotate-45"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  </button>
              </div>
          ))}
          <button onClick={handleNewTab} className="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-colors ml-1">
              <Icons.Plus />
          </button>
      </div>

      {/* Navigation Toolbar */}
      <div className="bg-slate-900 p-2 flex items-center space-x-3 border-b border-slate-800">
          <div className="flex space-x-1 text-slate-400">
              <button 
                className={`p-1.5 hover:bg-slate-800 rounded transition-colors ${!canGoBack && 'opacity-30 cursor-not-allowed'}`}
                onClick={goBack} disabled={!canGoBack} title="Go Back"
              >
                  <Icons.Play />
              </button>
              <button 
                className={`p-1.5 hover:bg-slate-800 rounded rotate-180 transition-colors ${!canGoForward && 'opacity-30 cursor-not-allowed'}`}
                onClick={goForward} disabled={!canGoForward} title="Go Forward"
              >
                  <Icons.Play />
              </button>
              <button onClick={handleReload} className="p-1.5 hover:bg-slate-800 rounded hover:text-white transition-colors" title="Reload">
                  <Icons.Activity />
              </button>
          </div>
          
          {/* Omnibox */}
          <form onSubmit={handleUrlSubmit} className="flex-1 flex items-center bg-slate-950 border border-slate-700 rounded-full px-3 py-1.5 text-xs text-slate-300 focus-within:border-primary-500 focus-within:ring-1 focus-within:ring-primary-500/20 transition-all shadow-inner relative overflow-hidden">
               {activeTab?.isLoading && (
                  <div className="absolute bottom-0 left-0 h-[2px] bg-primary-500/50 animate-[shimmer_2s_infinite] w-full"></div>
              )}
              <span className={`mr-2 ${activeTab?.securityState === 'secure' ? 'text-emerald-500' : 'text-slate-500'}`}>
                  <Icons.Lock />
              </span>
              <input 
                type="text" 
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 bg-transparent outline-none placeholder-slate-600 font-mono"
                placeholder="Search or enter address"
              />
              <button type="button" onClick={forceErrorState} title="Site not loading? Click to troubleshoot" className="ml-2 text-slate-600 hover:text-red-400">
                  <Icons.AlertTriangle />
              </button>
          </form>

          <div className="flex items-center space-x-3 text-slate-400 border-l border-slate-800 pl-3">
              <div className="flex items-center space-x-2">
                 <div className="flex flex-col items-end">
                     <div 
                        onClick={toggleProxy}
                        className={`flex items-center space-x-1 cursor-pointer transition-all px-2 py-0.5 rounded border mb-0.5 ${proxyEnabled && engineMode === 'iframe' ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-transparent border-transparent hover:bg-slate-800'} ${engineMode === 'cloud' ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={engineMode === 'cloud' ? "Proxy managed by Cloud Engine" : "Enable Proxy Tunnel"}
                    >
                        <span className={`text-[10px] font-bold ${proxyEnabled && engineMode === 'iframe' ? 'text-emerald-400' : 'text-slate-500'}`}>
                            PROXY
                        </span>
                        <div className={`w-2 h-2 rounded-full shadow-[0_0_5px_rgba(16,185,129,0.5)] transition-colors ${proxyEnabled && engineMode === 'iframe' ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
                    </div>
                 </div>
              </div>
              
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center text-white text-[10px] font-bold ring-2 ring-slate-800/50 cursor-pointer shadow-lg">
                  HK
              </div>
          </div>
      </div>

      {/* Viewport Content */}
      <div className="flex-1 bg-white relative">
          {renderViewport()}

          {/* DevTools Overlay Mock */}
          <div className="absolute bottom-0 left-0 right-0 h-7 bg-slate-100 border-t border-slate-300 flex items-center px-2 text-[10px] text-slate-600 font-sans select-none z-10">
              <div className="flex space-x-4 border-r border-slate-300 pr-4 mr-4">
                 <span className="hover:text-slate-900 cursor-pointer">Console</span>
                 <span className="hover:text-slate-900 cursor-pointer">Elements</span>
                 <span className="hover:text-slate-900 cursor-pointer font-bold text-blue-600">Network</span>
              </div>
              <span className="flex-1 text-slate-400 italic">
                  {engineMode === 'cloud' ? 'Attached to Remote Target (ws://9222)' : 'DevTools attached to PID 1027'}
              </span>
          </div>
      </div>
    </div>
  );
};
