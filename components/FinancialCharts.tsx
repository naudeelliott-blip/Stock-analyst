
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { ChartDataPoint } from '../types';

interface FinancialChartsProps {
  data: ChartDataPoint[];
}

export const FinancialCharts: React.FC<FinancialChartsProps> = ({ data }) => {
  const formatValue = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
    return `$${value.toLocaleString()}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Revenue & Net Income Chart */}
      <div className="bg-slate-800/40 border border-slate-700 p-6 rounded-2xl h-[400px]">
        <h3 className="text-lg font-semibold mb-6 text-slate-200">Revenue & Net Income Performance</h3>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis 
              dataKey="period" 
              stroke="#94a3b8" 
              fontSize={12} 
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={12} 
              tickFormatter={formatValue}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              itemStyle={{ fontSize: '12px' }}
              labelStyle={{ color: '#f8fafc', fontWeight: 'bold', marginBottom: '4px' }}
              formatter={(value: number) => [formatValue(value), '']}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            <Bar dataKey="revenue" name="Total Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="netIncome" name="Net Income" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Margins Chart */}
      <div className="bg-slate-800/40 border border-slate-700 p-6 rounded-2xl h-[400px]">
        <h3 className="text-lg font-semibold mb-6 text-slate-200">Margin Efficiency Trends</h3>
        <ResponsiveContainer width="100%" height="85%">
          <AreaChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorMargin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="period" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              formatter={(v: number) => [`${v}%`, 'Margin']}
            />
            <Area 
              type="monotone" 
              dataKey="margin" 
              stroke="#8b5cf6" 
              fillOpacity={1} 
              fill="url(#colorMargin)" 
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
