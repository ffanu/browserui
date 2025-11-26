
import React, { useState } from 'react';
import { Icons } from '../constants';
import { StorageItem, IDBDatabaseInfo, ServiceWorkerInfo } from '../types';

export const StorageDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'local' | 'session' | 'indexeddb' | 'sw'>('local');

  // --- Mock Data States ---
  const [localStorageItems, setLocalStorageItems] = useState<StorageItem[]>([
    { key: 'theme', value: 'dark' },
    { key: 'authToken', value: 'eyJhGciOiJIUzI1NiIsIn...' },
    { key: 'userPreferences', value: '{"notifications":true,"sidebar":true}' },
  ]);

  const [sessionStorageItems, setSessionStorageItems] = useState<StorageItem[]>([
    { key: 'currentTab', value: 'dashboard' },
    { key: 'scrollPosition', value: '1250' },
  ]);

  const [idbDatabases] = useState<IDBDatabaseInfo[]>([
    { name: 'AppCacheDB', version: 3, objectStores: ['assets', 'routes'] },
    { name: 'UserDataDB', version: 1, objectStores: ['profiles', 'settings', 'logs'] },
  ]);

  const [serviceWorkers] = useState<ServiceWorkerInfo[]>([
    { id: 'sw-1', scope: 'https://harmonika.browser/app/', url: '/sw.js', status: 'activated' },
    { id: 'sw-2', scope: 'https://harmonika.browser/engine/', url: '/engine-worker.js', status: 'activated' },
  ]);

  // --- Actions ---
  const handleDeleteItem = (key: string, type: 'local' | 'session') => {
    if (type === 'local') {
      setLocalStorageItems(prev => prev.filter(item => item.key !== key));
    } else {
      setSessionStorageItems(prev => prev.filter(item => item.key !== key));
    }
  };

  const [newItem, setNewItem] = useState({ key: '', value: '' });

  const handleAddItem = (type: 'local' | 'session') => {
    if (!newItem.key) return;
    const newItemObj = { key: newItem.key, value: newItem.value };
    if (type === 'local') {
      setLocalStorageItems([...localStorageItems, newItemObj]);
    } else {
      setSessionStorageItems([...sessionStorageItems, newItemObj]);
    }
    setNewItem({ key: '', value: '' });
  };

  // --- Usage Calculation ---
  const calculateUsage = (items: StorageItem[]) => {
    // Roughly char count * 2 bytes
    const bytes = items.reduce((acc, item) => acc + (item.key.length + item.value.length) * 2, 0);
    return (bytes / 1024).toFixed(2);
  };

  const renderStorageTable = (items: StorageItem[], type: 'local' | 'session') => (
    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-850">
        <div>
           <div className="text-sm font-semibold text-slate-300">
             {type === 'local' ? 'LocalStorage' : 'SessionStorage'} Area
           </div>
           <div className="text-xs text-slate-500 mt-1">
             Usage: <span className="text-primary-400">{calculateUsage(items)} KB</span> / 5120 KB
           </div>
        </div>
        <div className="flex space-x-2">
            <input 
              type="text" 
              placeholder="Key" 
              value={newItem.key}
              onChange={(e) => setNewItem({...newItem, key: e.target.value})}
              className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 outline-none focus:border-primary-500 w-24"
            />
            <input 
              type="text" 
              placeholder="Value" 
              value={newItem.value}
              onChange={(e) => setNewItem({...newItem, value: e.target.value})}
              className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300 outline-none focus:border-primary-500 w-32"
            />
            <button 
              onClick={() => handleAddItem(type)}
              className="p-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded transition-colors"
            >
              <Icons.Plus />
            </button>
        </div>
      </div>
      <div className="overflow-y-auto flex-1 p-0">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-800/50 text-slate-400 font-medium sticky top-0">
            <tr>
              <th className="p-3 border-b border-slate-800 w-1/4">Key</th>
              <th className="p-3 border-b border-slate-800">Value</th>
              <th className="p-3 border-b border-slate-800 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {items.map((item, idx) => (
              <tr key={idx} className="hover:bg-slate-800/30 transition-colors group">
                <td className="p-3 font-mono text-emerald-400 font-medium truncate max-w-[150px]" title={item.key}>{item.key}</td>
                <td className="p-3 font-mono text-slate-400 truncate max-w-[250px]" title={item.value}>{item.value}</td>
                <td className="p-3 text-center">
                  <button 
                    onClick={() => handleDeleteItem(item.key, type)}
                    className="text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Icons.Trash />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
                <tr>
                    <td colSpan={3} className="p-8 text-center text-slate-600 italic">No entries found in storage.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-2xl font-light text-slate-100">Client Storage Manager</h2>
          <p className="text-sm text-slate-400 mt-1">Inspect and modify virtual storage APIs (IDB, LocalStorage, Cache).</p>
        </div>
        
        <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
            {['local', 'session', 'indexeddb', 'sw'].map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-4 py-1.5 text-xs font-medium rounded transition-all duration-200 ${
                        activeTab === tab 
                        ? 'bg-slate-800 text-white shadow-sm' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                >
                    {tab === 'local' ? 'LocalStorage' : 
                     tab === 'session' ? 'SessionStorage' : 
                     tab === 'sw' ? 'Service Workers' : 'IndexedDB'}
                </button>
            ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
        
        {/* Left Col: Quota & Overview */}
        <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
                <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center">
                    <span className="mr-2"><Icons.HardDrive /></span> Storage Quota
                </h3>
                
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Used Space</span>
                            <span className="text-slate-200">14.2 MB / 1024 MB</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '1.4%' }}></div>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                            <div className="text-[10px] text-slate-500 uppercase tracking-wider">Origin</div>
                            <div className="text-xs text-primary-400 font-mono mt-1">harmonika.browser</div>
                        </div>
                         <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                            <div className="text-[10px] text-slate-500 uppercase tracking-wider">Persisted</div>
                            <div className="text-xs text-emerald-400 font-mono mt-1">TRUE</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex flex-col items-center justify-center hover:border-primary-500/30 transition-colors group cursor-pointer" onClick={() => setActiveTab('local')}>
                    <div className="text-slate-500 group-hover:text-primary-400 mb-2 transition-colors"><Icons.Save /></div>
                    <div className="text-2xl font-light text-slate-200">{localStorageItems.length}</div>
                    <div className="text-[10px] text-slate-500 uppercase">Local Keys</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex flex-col items-center justify-center hover:border-purple-500/30 transition-colors group cursor-pointer" onClick={() => setActiveTab('indexeddb')}>
                    <div className="text-slate-500 group-hover:text-purple-400 mb-2 transition-colors"><Icons.Database /></div>
                    <div className="text-2xl font-light text-slate-200">{idbDatabases.length}</div>
                    <div className="text-[10px] text-slate-500 uppercase">Databases</div>
                </div>
            </div>
        </div>

        {/* Right Col: Interactive Editors */}
        <div className="lg:col-span-2 h-full">
            {activeTab === 'local' && renderStorageTable(localStorageItems, 'local')}
            {activeTab === 'session' && renderStorageTable(sessionStorageItems, 'session')}
            
            {activeTab === 'indexeddb' && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg h-full overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-slate-800 bg-slate-850">
                        <h3 className="text-sm font-semibold text-slate-300">IndexedDB Inspector</h3>
                    </div>
                    <div className="p-4 grid grid-cols-1 gap-4 overflow-y-auto">
                        {idbDatabases.map((db, idx) => (
                            <div key={idx} className="border border-slate-700 rounded-lg overflow-hidden bg-slate-950">
                                <div className="bg-slate-800/50 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
                                    <div className="flex items-center space-x-2">
                                        <Icons.Database />
                                        <span className="text-sm font-medium text-slate-200">{db.name}</span>
                                        <span className="text-xs text-slate-500 bg-slate-800 px-1.5 rounded">v{db.version}</span>
                                    </div>
                                    <button className="text-xs text-red-400 hover:text-red-300">Delete DB</button>
                                </div>
                                <div className="p-3">
                                    <div className="text-[10px] text-slate-500 uppercase mb-2">Object Stores</div>
                                    <div className="flex flex-wrap gap-2">
                                        {db.objectStores.map(store => (
                                            <div key={store} className="flex items-center space-x-2 px-2 py-1 bg-slate-900 rounded border border-slate-800 text-xs text-slate-300">
                                                <Icons.Layout />
                                                <span>{store}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'sw' && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg h-full overflow-hidden flex flex-col">
                     <div className="p-4 border-b border-slate-800 bg-slate-850">
                        <h3 className="text-sm font-semibold text-slate-300">Service Workers</h3>
                    </div>
                    <div className="p-4 space-y-4">
                        {serviceWorkers.map(sw => (
                             <div key={sw.id} className="border border-slate-700 rounded-lg bg-slate-950 p-4 flex items-start justify-between">
                                 <div>
                                     <div className="flex items-center space-x-2 mb-2">
                                         <div className={`w-2 h-2 rounded-full ${sw.status === 'activated' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
                                         <span className="text-sm font-medium text-slate-200 font-mono">{sw.url}</span>
                                     </div>
                                     <div className="space-y-1">
                                        <div className="text-xs text-slate-500">Scope: <span className="text-slate-400">{sw.scope}</span></div>
                                        <div className="text-xs text-slate-500">ID: <span className="text-slate-400">{sw.id}</span></div>
                                     </div>
                                 </div>
                                 <div className="flex flex-col items-end space-y-2">
                                     <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide border ${
                                         sw.status === 'activated' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                                         sw.status === 'installing' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                                         'bg-slate-800 text-slate-400 border-slate-700'
                                     }`}>
                                         {sw.status}
                                     </span>
                                     <button className="text-xs text-slate-400 hover:text-white underline">Unregister</button>
                                 </div>
                             </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};
