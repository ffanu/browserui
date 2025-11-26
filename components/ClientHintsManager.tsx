
import React, { useState } from 'react';
import { Icons } from '../constants';
import { ClientHintsConfig } from '../types';

export const ClientHintsManager: React.FC = () => {
  const [config, setConfig] = useState<ClientHintsConfig>({
    brands: [
      { brand: "Not_A Brand", version: "8" },
      { brand: "Chromium", version: "120" },
      { brand: "Google Chrome", version: "120" }
    ],
    mobile: false,
    platform: "Windows",
    platformVersion: "15.0.0",
    architecture: "x86",
    bitness: "64",
    model: "",
    fullVersionList: true
  });

  const [newBrand, setNewBrand] = useState({ brand: '', version: '' });

  const addBrand = () => {
    if (newBrand.brand && newBrand.version) {
      setConfig(prev => ({
        ...prev,
        brands: [...prev.brands, newBrand]
      }));
      setNewBrand({ brand: '', version: '' });
    }
  };

  const removeBrand = (index: number) => {
    setConfig(prev => ({
      ...prev,
      brands: prev.brands.filter((_, i) => i !== index)
    }));
  };

  const updateConfig = (key: keyof ClientHintsConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  // Generate Header Preview
  const generateHeaders = () => {
    const brandsString = config.brands.map(b => `"${b.brand}";v="${b.version}"`).join(', ');
    
    return `
sec-ch-ua: ${brandsString}
sec-ch-ua-mobile: ?${config.mobile ? '1' : '0'}
sec-ch-ua-platform: "${config.platform}"
sec-ch-ua-arch: "${config.architecture}"
sec-ch-ua-bitness: "${config.bitness}"
sec-ch-ua-full-version-list: ${config.brands.map(b => `"${b.brand}";v="${b.version}.0.0.0"`).join(', ')}
sec-ch-ua-model: "${config.model}"
sec-ch-ua-platform-version: "${config.platformVersion}"
`.trim();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-2xl font-light text-slate-100">Client Hints Manager</h2>
          <p className="text-sm text-slate-400 mt-1">Configure high-entropy HTTP headers for browser fingerprinting.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Configuration */}
        <div className="space-y-6">
          
          {/* Brands Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center">
              <span className="mr-2"><Icons.Tag /></span> Brand List (GREASE)
            </h3>
            
            <div className="space-y-3 mb-4">
              {config.brands.map((b, idx) => (
                <div key={idx} className="flex items-center space-x-2 bg-slate-950 p-2 rounded border border-slate-800">
                   <div className="flex-1 text-xs font-mono text-slate-300">"{b.brand}"; v="{b.version}"</div>
                   <button 
                     onClick={() => removeBrand(idx)}
                     className="text-slate-500 hover:text-red-400 transition-colors"
                   >
                     <Icons.Trash />
                   </button>
                </div>
              ))}
            </div>

            <div className="flex space-x-2 pt-2 border-t border-slate-800">
               <input 
                 type="text" 
                 placeholder="Brand Name"
                 value={newBrand.brand}
                 onChange={(e) => setNewBrand({...newBrand, brand: e.target.value})}
                 className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 outline-none focus:border-primary-500"
               />
               <input 
                 type="text" 
                 placeholder="Ver"
                 value={newBrand.version}
                 onChange={(e) => setNewBrand({...newBrand, version: e.target.value})}
                 className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 outline-none focus:border-primary-500"
               />
               <button 
                 onClick={addBrand}
                 className="p-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded transition-colors"
               >
                 <Icons.Plus />
               </button>
            </div>
          </div>

          {/* Platform & Environment */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
             <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center">
              <span className="mr-2"><Icons.Monitor /></span> Environment
            </h3>
            
            <div className="space-y-4">
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Platform</label>
                    <select 
                      value={config.platform}
                      onChange={(e) => updateConfig('platform', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500"
                    >
                      <option value="Windows">Windows</option>
                      <option value="macOS">macOS</option>
                      <option value="Linux">Linux</option>
                      <option value="Android">Android</option>
                      <option value="iOS">iOS</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">OS Version</label>
                    <input 
                      type="text"
                      value={config.platformVersion}
                      onChange={(e) => updateConfig('platformVersion', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500"
                    />
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Architecture</label>
                    <select 
                      value={config.architecture}
                      onChange={(e) => updateConfig('architecture', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500"
                    >
                      <option value="x86">x86</option>
                      <option value="arm">arm</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Bitness</label>
                    <select 
                      value={config.bitness}
                      onChange={(e) => updateConfig('bitness', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500"
                    >
                      <option value="64">64-bit</option>
                      <option value="32">32-bit</option>
                    </select>
                  </div>
               </div>
               
               <div className="pt-2 border-t border-slate-800">
                  <label className="flex items-center cursor-pointer justify-between">
                     <span className="text-xs text-slate-400 flex items-center"><Icons.Smartphone /><span className="ml-2">Mobile Device</span></span>
                     <div className="relative">
                        <input 
                          type="checkbox" 
                          checked={config.mobile}
                          onChange={(e) => updateConfig('mobile', e.target.checked)}
                          className="sr-only" 
                        />
                        <div className={`block w-8 h-4 rounded-full transition-colors ${config.mobile ? 'bg-primary-500/20' : 'bg-slate-700'}`}></div>
                        <div className={`absolute left-0.5 top-0.5 bg-white w-3 h-3 rounded-full transition-transform ${config.mobile ? 'translate-x-4 bg-primary-400' : 'bg-slate-400'}`}></div>
                     </div>
                  </label>
                  
                  {config.mobile && (
                    <div className="mt-2 animate-in fade-in slide-in-from-top-1">
                        <label className="text-xs text-slate-500 mb-1 block">Device Model</label>
                        <input 
                          type="text"
                          value={config.model}
                          onChange={(e) => updateConfig('model', e.target.value)}
                          placeholder="e.g. Nexus 5"
                          className="w-full bg-slate-950 border border-slate-700 rounded text-xs text-slate-300 p-2 outline-none focus:border-primary-500"
                        />
                    </div>
                  )}
               </div>
            </div>
          </div>
        </div>

        {/* Right Column: Output Preview */}
        <div className="flex flex-col h-full">
           <div className="bg-slate-900 border border-slate-800 rounded-lg flex-1 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-800 bg-slate-850 flex justify-between items-center">
                 <h3 className="text-sm font-semibold text-slate-300">Generated Headers Preview</h3>
                 <span className="text-xs text-slate-500 font-mono">High Entropy</span>
              </div>
              <div className="flex-1 p-4 bg-slate-950 overflow-x-auto relative group">
                 <pre className="text-xs font-mono text-emerald-400 whitespace-pre-wrap leading-relaxed">
                   {generateHeaders()}
                 </pre>
                 <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button className="px-2 py-1 bg-slate-800 text-slate-400 text-[10px] rounded border border-slate-700 hover:text-white">Copy</button>
                 </div>
              </div>
              <div className="p-4 border-t border-slate-800 bg-slate-900 text-xs text-slate-500">
                  These headers will be injected into all outgoing requests matching the active profile context.
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
