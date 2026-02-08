
import React from 'react';
import { WatchlistItem } from '../types';

interface WatchlistProps {
  items: WatchlistItem[];
  onSelect: (ticker: string) => void;
  onRemove: (ticker: string) => void;
}

export const Watchlist: React.FC<WatchlistProps> = ({ items, onSelect, onRemove }) => {
  return (
    <div className="bg-slate-900 border-r border-slate-800 h-full flex flex-col">
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
          Watchlist
        </h2>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {items.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-slate-500 text-sm">Your watchlist is empty.</p>
            <p className="text-slate-600 text-xs mt-2">Search for a company to add it here.</p>
          </div>
        ) : (
          items.map((item) => {
            const isPositive = item.dailyChangePercent?.startsWith('+');
            return (
              <div 
                key={item.ticker}
                className="group p-4 border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors cursor-pointer relative"
                onClick={() => onSelect(item.ticker)}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-mono font-bold text-blue-400">{item.ticker}</span>
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-mono font-bold text-slate-200">{item.currentPrice}</span>
                    <span className={`text-[10px] font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {item.dailyChangePercent}
                    </span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(item.ticker);
                    }}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity p-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="text-xs font-medium text-slate-400 truncate pr-12">{item.name}</div>
                {item.userSummary && (
                  <div className="mt-2 text-[10px] text-slate-500 italic truncate">
                    "{item.userSummary}"
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
