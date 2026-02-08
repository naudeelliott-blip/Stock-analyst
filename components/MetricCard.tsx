
import React from 'react';
import { FinancialMetric } from '../types';

interface MetricCardProps {
  metric: FinancialMetric;
}

export const MetricCard: React.FC<MetricCardProps> = ({ metric }) => {
  const getTrendColor = () => {
    if (metric.trend === 'up') return 'text-emerald-400';
    if (metric.trend === 'down') return 'text-rose-400';
    return 'text-slate-400';
  };

  const getTrendIcon = () => {
    if (metric.trend === 'up') return '↑';
    if (metric.trend === 'down') return '↓';
    return '•';
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 p-4 rounded-xl hover:border-blue-500/50 transition-all group">
      <div className="flex justify-between items-start mb-1">
        <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">{metric.label}</span>
        <span className={`${getTrendColor()} font-bold`}>{getTrendIcon()}</span>
      </div>
      <div className="text-2xl font-bold font-mono text-slate-100 group-hover:text-blue-400 transition-colors">
        {metric.value}
      </div>
      {metric.description && (
        <p className="mt-2 text-xs text-slate-500 leading-relaxed italic line-clamp-2">
          {metric.description}
        </p>
      )}
    </div>
  );
};
