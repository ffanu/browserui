import React, { useState } from 'react';
import { FileNode } from '../types';
import { Icons } from '../constants';

interface FileTreeProps {
  node: FileNode;
  level?: number;
}

export const FileTree: React.FC<FileTreeProps> = ({ node, level = 0 }) => {
  const [isOpen, setIsOpen] = useState(true);
  const isFolder = node.type === 'folder';
  const paddingLeft = `${level * 1.5}rem`;

  return (
    <div className="text-sm select-none">
      <div 
        className={`flex items-center py-1 px-2 hover:bg-slate-800 rounded cursor-pointer transition-colors duration-200 group`}
        style={{ paddingLeft }}
        onClick={() => isFolder && setIsOpen(!isOpen)}
      >
        <span className="mr-2 text-slate-400 group-hover:text-primary-400">
          {isFolder ? <Icons.Folder /> : <Icons.File />}
        </span>
        <span className={`font-mono ${isFolder ? 'font-semibold text-slate-200' : 'text-slate-400'}`}>
          {node.name}
        </span>
        {node.description && (
          <span className="ml-3 text-xs text-slate-600 hidden group-hover:inline-block truncate max-w-xs">
            // {node.description}
          </span>
        )}
      </div>
      {isOpen && node.children && (
        <div>
          {node.children.map((child, index) => (
            <FileTree key={`${child.name}-${index}`} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};