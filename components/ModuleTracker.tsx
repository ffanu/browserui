import React from 'react';
import { RoadmapStep } from '../types';
import { Icons } from '../constants';

interface ModuleTrackerProps {
  steps: RoadmapStep[];
}

export const ModuleTracker: React.FC<ModuleTrackerProps> = ({ steps }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'in-progress': return 'text-primary-400 bg-primary-400/10 border-primary-400/20';
      default: return 'text-slate-500 bg-slate-800/50 border-slate-700/50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <Icons.CheckCircle />;
      case 'in-progress': return <Icons.Activity />;
      default: return <Icons.Circle />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {steps.map((step) => (
        <div 
          key={step.id} 
          className={`p-5 rounded-lg border backdrop-blur-sm transition-all duration-300 hover:shadow-lg ${getStatusColor(step.status)} bg-opacity-10`}
        >
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-bold tracking-tight">{step.title}</h3>
            <span className="opacity-80">{getStatusIcon(step.status)}</span>
          </div>
          
          <ul className="space-y-2">
            {step.items.map((item, idx) => (
              <li key={idx} className="flex items-start text-sm opacity-80">
                <span className="mr-2 mt-1 block w-1 h-1 rounded-full bg-current opacity-60"></span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          
          <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-xs uppercase tracking-wider font-semibold opacity-60">
            <span>{step.id}</span>
            <span>{step.status.replace('-', ' ')}</span>
          </div>
        </div>
      ))}
    </div>
  );
};