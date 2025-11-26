
import React, { useState } from 'react';
import { Icons } from '../constants';
import { Profile } from '../types';

const MOCK_PROFILES: Profile[] = [
  {
    id: 'prof-1',
    name: 'Main Identity (US)',
    browser: 'Chrome 120.0',
    os: 'Windows 11',
    resolution: '1920x1080',
    location: 'US - Virginia',
    status: 'active',
    lastUsed: 'Now',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    platform: 'Win32'
  },
  {
    id: 'prof-2',
    name: 'Dev Testing (Linux)',
    browser: 'Firefox 121.0',
    os: 'Ubuntu 22.04',
    resolution: '2560x1440',
    location: 'DE - Frankfurt',
    status: 'idle',
    lastUsed: '2 hours ago',
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0',
    platform: 'Linux x86_64'
  },
  {
    id: 'prof-3',
    name: 'Mobile Simulation',
    browser: 'Safari Mobile',
    os: 'iOS 17.2',
    resolution: '390x844',
    location: 'US - Oregon',
    status: 'idle',
    lastUsed: 'Yesterday',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
    platform: 'iPhone'
  }
];

export const ProfileManager: React.FC = () => {
  const [profiles, setProfiles] = useState<Profile[]>(MOCK_PROFILES);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);

  const handleCreate = () => {
    const newId = `prof-${Date.now()}`;
    const newProfile: Profile = {
      id: newId,
      name: `New Identity ${profiles.length + 1}`,
      browser: 'Chrome 120.0',
      os: 'Windows 10',
      resolution: '1920x1080',
      location: 'US - Random',
      status: 'idle',
      lastUsed: 'Never',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      platform: 'Win32'
    };
    setProfiles([...profiles, newProfile]);
  };

  const handleDelete = (id: string) => {
    setProfiles(profiles.filter(p => p.id !== id));
  };

  const handleActivate = (id: string) => {
    setProfiles(profiles.map(p => ({
      ...p,
      status: p.id === id ? 'active' : 'idle'
    })));
  };

  const handleEdit = (profile: Profile) => {
    setEditingProfile({ ...profile });
  };

  const handleSaveEdit = () => {
    if (editingProfile) {
      setProfiles(profiles.map(p => p.id === editingProfile.id ? editingProfile : p));
      setEditingProfile(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingProfile(null);
  };

  const handleInputChange = (field: keyof Profile, value: string) => {
    if (editingProfile) {
      setEditingProfile({ ...editingProfile, [field]: value });
    }
  };

  return (
    <div className="space-y-6 relative">
       {/* Header */}
       <div className="flex justify-between items-end mb-4">
          <div>
            <h2 className="text-2xl font-light text-slate-100">Identity Profiles</h2>
            <p className="text-sm text-slate-400 mt-1">Manage isolated browser environments and digital fingerprints.</p>
          </div>
          <button 
            onClick={handleCreate}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm rounded transition-colors flex items-center font-medium"
          >
            <span className="mr-2"><Icons.Plus /></span> Create Profile
          </button>
       </div>

       {/* Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {profiles.map(profile => (
           <div 
             key={profile.id}
             className={`rounded-lg border p-5 transition-all duration-200 relative group ${
               profile.status === 'active' 
                 ? 'bg-primary-500/5 border-primary-500/50 shadow-[0_0_20px_rgba(14,165,233,0.1)]' 
                 : 'bg-slate-900 border-slate-800 hover:border-slate-700'
             }`}
           >
             {/* Active Badge */}
             {profile.status === 'active' && (
               <div className="absolute top-4 right-4 flex items-center text-xs font-bold text-primary-400 bg-primary-400/10 px-2 py-1 rounded border border-primary-400/20">
                 <span className="w-1.5 h-1.5 rounded-full bg-primary-400 mr-2 animate-pulse"></span>
                 ACTIVE
               </div>
             )}

             <div className="flex items-center mb-4">
               <div className={`p-3 rounded-lg ${profile.status === 'active' ? 'bg-primary-500/20 text-primary-400' : 'bg-slate-800 text-slate-400'}`}>
                 <Icons.Users />
               </div>
               <div className="ml-3">
                 <h3 className="font-semibold text-slate-200">{profile.name}</h3>
                 <div className="text-xs text-slate-500">ID: {profile.id}</div>
               </div>
             </div>

             <div className="space-y-3 mb-6">
               <div className="flex items-center justify-between text-sm">
                 <div className="flex items-center text-slate-400">
                   <span className="w-4 mr-2"><Icons.Monitor /></span>
                   OS / Browser
                 </div>
                 <span className="text-slate-200 font-mono text-xs">{profile.os} • {profile.browser.split(' ')[0]}</span>
               </div>
               
               <div className="flex items-center justify-between text-sm">
                 <div className="flex items-center text-slate-400">
                   <span className="w-4 mr-2"><Icons.Cpu /></span>
                   Resolution
                 </div>
                 <span className="text-slate-200 font-mono text-xs">{profile.resolution}</span>
               </div>

               <div className="flex items-center justify-between text-sm">
                 <div className="flex items-center text-slate-400">
                   <span className="w-4 mr-2"><Icons.Globe /></span>
                   Location
                 </div>
                 <span className="text-slate-200 font-mono text-xs">{profile.location}</span>
               </div>
             </div>

             <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
               <span className="text-xs text-slate-500">Used: {profile.lastUsed}</span>
               
               <div className="flex space-x-2">
                 {profile.status !== 'active' && (
                   <button 
                     onClick={() => handleActivate(profile.id)}
                     className="p-2 hover:bg-emerald-500/10 text-slate-400 hover:text-emerald-400 rounded transition-colors"
                     title="Activate Profile"
                   >
                     <Icons.Play />
                   </button>
                 )}
                 <button 
                   onClick={() => handleEdit(profile)}
                   className="p-2 hover:bg-blue-500/10 text-slate-400 hover:text-blue-400 rounded transition-colors"
                   title="Edit Profile"
                 >
                   <Icons.Edit />
                 </button>
                 <button 
                   onClick={() => handleDelete(profile.id)}
                   className="p-2 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded transition-colors"
                   title="Delete Profile"
                 >
                   <Icons.Trash />
                 </button>
               </div>
             </div>

           </div>
         ))}
       </div>

       {/* Edit Modal */}
       {editingProfile && (
         <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-slate-900 border border-slate-700 rounded-lg w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
             <div className="p-6 border-b border-slate-800 flex justify-between items-center sticky top-0 bg-slate-900 z-10">
               <h3 className="text-xl font-semibold text-white">Edit Profile</h3>
               <button onClick={handleCancelEdit} className="text-slate-400 hover:text-white">
                 <span className="text-2xl">&times;</span>
               </button>
             </div>
             
             <div className="p-6 space-y-4">
               <div>
                 <label className="block text-sm font-medium text-slate-400 mb-1">Profile Name</label>
                 <input 
                   type="text" 
                   value={editingProfile.name}
                   onChange={(e) => handleInputChange('name', e.target.value)}
                   className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                 />
               </div>

               <div>
                 <label className="block text-sm font-medium text-slate-400 mb-1">User Agent</label>
                 <textarea 
                   rows={3}
                   value={editingProfile.userAgent}
                   onChange={(e) => handleInputChange('userAgent', e.target.value)}
                   className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors font-mono text-xs"
                   placeholder="Mozilla/5.0 (Windows NT 10.0; Win64; x64)..."
                 />
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-medium text-slate-400 mb-1">Operating System</label>
                   <input 
                     type="text" 
                     value={editingProfile.os}
                     onChange={(e) => handleInputChange('os', e.target.value)}
                     className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-400 mb-1">Platform</label>
                   <input 
                     type="text" 
                     value={editingProfile.platform}
                     onChange={(e) => handleInputChange('platform', e.target.value)}
                     className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                     placeholder="Win32"
                   />
                 </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-medium text-slate-400 mb-1">Browser</label>
                   <input 
                     type="text" 
                     value={editingProfile.browser}
                     onChange={(e) => handleInputChange('browser', e.target.value)}
                     className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-400 mb-1">Resolution</label>
                   <input 
                     type="text" 
                     value={editingProfile.resolution}
                     onChange={(e) => handleInputChange('resolution', e.target.value)}
                     className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                   />
                 </div>
               </div>
               
               <div>
                   <label className="block text-sm font-medium text-slate-400 mb-1">Location</label>
                   <input 
                     type="text" 
                     value={editingProfile.location}
                     onChange={(e) => handleInputChange('location', e.target.value)}
                     className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                   />
               </div>
             </div>

             <div className="p-6 border-t border-slate-800 flex justify-end space-x-3 bg-slate-900/50">
               <button 
                 onClick={handleCancelEdit}
                 className="px-4 py-2 text-slate-300 hover:text-white text-sm font-medium transition-colors"
               >
                 Cancel
               </button>
               <button 
                 onClick={handleSaveEdit}
                 className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm rounded font-medium shadow-lg shadow-primary-500/20 transition-all"
               >
                 Save Changes
               </button>
             </div>
           </div>
         </div>
       )}
    </div>
  );
};
