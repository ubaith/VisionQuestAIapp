import React from 'react';
import { Eye, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="py-6 px-4 md:px-8 border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 blur-lg opacity-20 rounded-full"></div>
            <div className="bg-zinc-800 p-2 rounded-xl border border-zinc-700 relative z-10">
              <Eye className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              Visual Audit AI
            </h1>
            <p className="text-xs text-zinc-500 font-medium">Bookshelf & Inventory Comparator</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="font-medium">Diff Analysis</span>
        </div>
      </div>
    </header>
  );
};