
import React, { useState } from 'react';
import { Icons } from '../constants';
import { Extension } from '../types';

export const ExtensionManager: React.FC = () => {
  const [extensions, setExtensions] = useState<Extension[]>([
    {
      id: 'ext-1',
      name: 'uBlock Origin',
      version: '1.54.0',
      description: 'Finally, an efficient blocker. Easy on CPU and memory.',
      enabled: true,
      permissions: ['webRequest', 'storage', 'tabs', 'unlimitedStorage'],
      backgroundStatus: 'active',
      icon: <div className="w-full h-full bg-red-900 text-red-300 flex items-center justify-center font-bold text-xs rounded">uBO</div>
    },
    {
      id: 'ext-2',
      name: 'React Developer Tools',
      version: '4.28.0',
      description: 'Adds React debugging tools to the Chrome Developer Tools.',
      enabled: true,
      permissions: ['file:///*', 'http://*/*', 'https://*/*'],
      backgroundStatus: 'suspended',
      icon: <div className="w-full h-full bg-cyan-900 text-cyan-300 flex items-center justify-center font-bold text-xs rounded">R</div>
    },
    {
      id: 'ext-3',
      name: 'Tampermonkey',
      version: '5.0.1',
      description: 'The world\'s most popular userscript manager.',
      enabled: false,
      permissions: ['notifications', 'contextMenus', 'webNavigation'],
      backgroundStatus: 'idle',
      icon: <div className="w-full h-full bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-xs rounded">TM</div>
    }
  ]);

  const toggleExtension = (id: string) => {
    setExtensions(extensions.map(ext => 
      ext.id === id ? { ...ext, enabled: !ext.enabled } : ext
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-2xl font-light text-slate-100">Extensions Manager</h2>
          <p className="text-sm text-slate-400 mt-1">Manage Manifest V3 WebExtensions and Background Services.</p>
        </div>
        <div className="flex space-x-3">
             <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded border border-slate-700 transition-colors">
                Load Unpacked
             </button>
             <button className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm rounded transition-colors flex items-center">
                <span className="mr-2"><Icons.Activity /></span> Update All
             </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {extensions.map(ext => (
          <div key={ext.id} className={`bg-slate-900 border ${ext.enabled ? 'border-slate-700' : 'border-slate-800 opacity-75'} rounded-lg p-5 transition-all`}>
             <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                   <div className="w-12 h-12 rounded bg-slate-800 border border-slate-700 p-0.5">
                      {ext.icon}
                   </div>
                   <div>
                      <div className="flex items-center space-x-3">
                         <h3 className="text-lg font-medium text-slate-200">{ext.name}</h3>
                         <span className="text-xs text-slate-500 bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded">v{ext.version}</span>
                         {!ext.enabled && <span className="text-[10px] uppercase font-bold text-slate-500">Disabled</span>}
                      </div>
                      <p className="text-sm text-slate-400 mt-1 max-w-2xl">{ext.description}</p>
                      <div className="flex items-center space-x-4 mt-3">
                          <div className="text-xs text-slate-500">ID: <span className="font-mono text-slate-600">{ext.id}</span></div>
                          <div className="flex items-center space-x-2">
                             <span className="text-xs text-slate-500">Service Worker:</span>
                             <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                                 !ext.enabled ? 'text-slate-500 bg-slate-800' :
                                 ext.backgroundStatus === 'active' ? 'text-emerald-400 bg-emerald-500/10' :
                                 ext.backgroundStatus === 'suspended' ? 'text-amber-400 bg-amber-500/10' :
                                 'text-slate-400 bg-slate-800'
                             }`}>
                                 {ext.enabled ? ext.backgroundStatus : 'INACTIVE'}
                             </span>
                          </div>
                      </div>
                   </div>
                </div>

                <div className="flex flex-col items-end space-y-4">
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={ext.enabled} 
                          onChange={() => toggleExtension(ext.id)}
                        />
                        <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                    <div className="flex space-x-2">
                        <button className="text-xs text-slate-400 hover:text-white transition-colors">Details</button>
                        <button className="text-xs text-slate-400 hover:text-red-400 transition-colors">Remove</button>
                    </div>
                </div>
             </div>
             
             {ext.enabled && (
                <div className="mt-4 pt-4 border-t border-slate-800/50">
                    <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Permissions</div>
                    <div className="flex flex-wrap gap-2">
                        {ext.permissions.map(perm => (
                            <span key={perm} className="text-xs font-mono text-slate-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
                                {perm}
                            </span>
                        ))}
                    </div>
                </div>
             )}
          </div>
        ))}
      </div>
    </div>
  );
};
