
import React, { useState, useEffect, useCallback } from 'react';
import { analyzeCompany, fetchMarketOverview } from './services/geminiService';
import { AppState, CompanyAnalysis, WatchlistItem, MarketNews, TrendingStock } from './types';
import { MetricCard } from './components/MetricCard';
import { FinancialCharts } from './components/FinancialCharts';
import { Watchlist } from './components/Watchlist';

const App: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [state, setState] = useState<AppState>({
    currentAnalysis: null,
    watchlist: JSON.parse(localStorage.getItem('equityPulse_watchlist') || '[]'),
    isLoading: false,
    isOverviewLoading: true,
    error: null,
    marketNews: [],
    trendingStocks: [],
  });
  const [userSummary, setUserSummary] = useState('');

  // Initial data fetch
  useEffect(() => {
    const loadOverview = async () => {
      try {
        const data = await fetchMarketOverview();
        setState(prev => ({ 
          ...prev, 
          marketNews: data.news, 
          trendingStocks: data.trending, 
          isOverviewLoading: false 
        }));
      } catch (err) {
        console.error("Failed to load overview", err);
        setState(prev => ({ ...prev, isOverviewLoading: false }));
      }
    };
    loadOverview();
  }, []);

  // Persist watchlist
  useEffect(() => {
    localStorage.setItem('equityPulse_watchlist', JSON.stringify(state.watchlist));
  }, [state.watchlist]);

  const handleSearch = async (e?: React.FormEvent, manualQuery?: string) => {
    if (e) e.preventDefault();
    const query = manualQuery || searchQuery;
    if (!query) return;

    setState(prev => ({ ...prev, isLoading: true, error: null, currentAnalysis: null }));
    try {
      const analysis = await analyzeCompany(query);
      setState(prev => ({ ...prev, currentAnalysis: analysis, isLoading: false }));
      
      const watchItem = state.watchlist.find(i => i.ticker.toLowerCase() === analysis.ticker.toLowerCase());
      setUserSummary(watchItem ? watchItem.userSummary : '');
    } catch (err: any) {
      console.error(err);
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: "Failed to analyze company. Please check the ticker or search term." 
      }));
    }
  };

  const addToWatchlist = () => {
    if (!state.currentAnalysis) return;
    const { ticker, name, currentPrice, dailyChangePercent } = state.currentAnalysis;
    
    if (state.watchlist.some(i => i.ticker === ticker)) return;

    const newItem: WatchlistItem = {
      ticker,
      name,
      addedAt: Date.now(),
      userSummary: userSummary,
      currentPrice,
      dailyChangePercent
    };

    setState(prev => ({
      ...prev,
      watchlist: [newItem, ...prev.watchlist]
    }));
  };

  const removeFromWatchlist = (ticker: string) => {
    setState(prev => ({
      ...prev,
      watchlist: prev.watchlist.filter(i => i.ticker !== ticker)
    }));
  };

  const saveSummary = () => {
    if (!state.currentAnalysis) return;
    setState(prev => ({
      ...prev,
      watchlist: prev.watchlist.map(item => 
        item.ticker === state.currentAnalysis?.ticker 
          ? { ...item, userSummary } 
          : item
      )
    }));
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-80 shrink-0 hidden md:flex flex-col border-r border-slate-800 bg-slate-900/30">
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
          <Watchlist 
            items={state.watchlist} 
            onSelect={(t) => handleSearch(undefined, t)} 
            onRemove={removeFromWatchlist}
          />
          
          {/* Trending Stocks in Sidebar */}
          <div className="p-6 border-t border-slate-800">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
              Market Trends
            </h3>
            <div className="space-y-3">
              {state.isOverviewLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-12 bg-slate-800/50 animate-pulse rounded-lg"></div>
                ))
              ) : (
                state.trendingStocks.slice(0, 5).map((stock, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSearch(undefined, stock.ticker)}
                    className="w-full flex justify-between items-center p-3 rounded-xl bg-slate-800/30 border border-slate-700/50 hover:border-blue-500/50 hover:bg-slate-800/60 transition-all text-left group"
                  >
                    <div>
                      <div className="font-mono font-bold text-slate-200 group-hover:text-blue-400">{stock.ticker}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[100px]">{stock.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-slate-300">{stock.price}</div>
                      <div className={`text-[10px] font-bold ${stock.change.includes('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {stock.change}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="p-6 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 sticky top-0 z-10">
          <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setState(prev => ({...prev, currentAnalysis: null, error: null}))}>
              <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white hidden sm:block">EquityPulse<span className="text-blue-500">Analyst</span></h1>
            </div>
            
            <form onSubmit={handleSearch} className="flex-1 flex w-full relative group">
              <input
                type="text"
                placeholder="Analyze a stock (e.g. AAPL, NVIDIA, Tesla)..."
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-12 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder-slate-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <button 
                type="submit"
                disabled={state.isLoading}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors"
              >
                {state.isLoading ? 'Analysing...' : 'Analyse'}
              </button>
            </form>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="max-w-5xl mx-auto">
            {state.isLoading && (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-slate-700 border-b-slate-500 rounded-full animate-spin-slow"></div>
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <p className="text-xl font-medium text-slate-300">Summoning AI Analyst...</p>
                  <p className="text-slate-500 text-sm animate-pulse">Deep-diving into Yahoo Finance & SEC Filings</p>
                </div>
              </div>
            )}

            {state.error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-center gap-3 mb-8">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {state.error}
              </div>
            )}

            {!state.isLoading && !state.currentAnalysis && !state.error && (
              <div className="space-y-12 pb-20">
                {/* Hero Section */}
                <div className="text-center py-12">
                  <h2 className="text-4xl font-extrabold text-white mb-4 tracking-tight">Market Intelligence <span className="text-blue-500">Dashboard</span></h2>
                  <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
                    AI-powered financial analysis at your fingertips. Analyse any ticker or catch up on the latest market-moving headlines.
                  </p>
                </div>

                {/* News & Trending Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* News Feed */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-white flex items-center gap-3">
                        <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                        </svg>
                        Global Market News
                      </h3>
                      <span className="text-xs text-slate-500 font-mono uppercase tracking-widest">Live Updates</span>
                    </div>
                    
                    <div className="space-y-4">
                      {state.isOverviewLoading ? (
                        Array(4).fill(0).map((_, i) => (
                          <div key={i} className="h-32 bg-slate-900/50 border border-slate-800 rounded-2xl animate-pulse"></div>
                        ))
                      ) : (
                        state.marketNews.map((news, i) => (
                          <a 
                            key={i} 
                            href={news.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="block p-6 bg-slate-900/40 border border-slate-800 rounded-2xl hover:bg-slate-800/50 hover:border-blue-500/30 transition-all group"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">{news.source}</span>
                              <span className="text-[10px] text-slate-500">{news.time}</span>
                            </div>
                            <h4 className="text-lg font-bold text-slate-100 group-hover:text-blue-400 transition-colors mb-2">{news.title}</h4>
                            <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">{news.summary}</p>
                            <div className="mt-3 flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${news.sentiment === 'positive' ? 'bg-emerald-500' : news.sentiment === 'negative' ? 'bg-rose-500' : 'bg-slate-500'}`}></div>
                              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{news.sentiment} Sentiment</span>
                            </div>
                          </a>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Trending Panel (Mobile/Tablet visible only) */}
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3">
                      <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                      Hot Assets
                    </h3>
                    <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-4">
                      {state.isOverviewLoading ? (
                        Array(5).fill(0).map((_, i) => (
                          <div key={i} className="h-16 bg-slate-800/50 animate-pulse rounded-2xl"></div>
                        ))
                      ) : (
                        state.trendingStocks.map((stock, i) => (
                          <div 
                            key={i} 
                            onClick={() => handleSearch(undefined, stock.ticker)}
                            className="flex justify-between items-center p-4 bg-slate-800/20 border border-slate-800 hover:border-blue-500/50 rounded-2xl cursor-pointer transition-all group"
                          >
                            <div>
                              <div className="font-mono font-bold text-blue-400">{stock.ticker}</div>
                              <div className="text-xs text-slate-500 truncate max-w-[120px]">{stock.name}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-mono font-bold text-slate-200">{stock.price}</div>
                              <div className={`text-xs font-bold ${stock.change.includes('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {stock.change}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    
                    {/* Quick Explore */}
                    <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-3xl">
                      <h4 className="font-bold text-blue-400 mb-2">Institutional Tech</h4>
                      <div className="flex flex-wrap gap-2">
                        {['AAPL', 'NVDA', 'MSFT', 'GOOGL', 'AMZN', 'META'].map(t => (
                          <button 
                            key={t}
                            onClick={() => handleSearch(undefined, t)}
                            className="px-3 py-1.5 bg-slate-900/50 border border-slate-700 rounded-lg text-xs hover:border-blue-500 transition-colors"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {state.currentAnalysis && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Company Header Card */}
                <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-3xl mb-8">
                  <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <span className="bg-blue-600/20 text-blue-400 font-mono font-bold px-4 py-1.5 rounded-lg border border-blue-500/20 text-lg">
                          {state.currentAnalysis.ticker}
                        </span>
                        <h2 className="text-4xl font-extrabold text-white tracking-tight">{state.currentAnalysis.name}</h2>
                      </div>
                      
                      <div className="flex items-baseline gap-4">
                        <div className="text-5xl font-mono font-bold text-white">
                          {state.currentAnalysis.currentPrice}
                        </div>
                        <div className={`flex items-center gap-1 font-bold text-xl ${state.currentAnalysis.dailyChangePercent.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {state.currentAnalysis.dailyChangePercent.startsWith('+') ? '▲' : '▼'}
                          {state.currentAnalysis.dailyChangePercent}
                        </div>
                        <div className="text-slate-500 text-sm font-medium uppercase tracking-wider">
                          Yahoo Finance Live
                        </div>
                      </div>

                      <p className="text-slate-400 max-w-3xl leading-relaxed text-lg">
                        {state.currentAnalysis.summary}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 shrink-0">
                      <button 
                        onClick={addToWatchlist}
                        disabled={state.watchlist.some(i => i.ticker === state.currentAnalysis?.ticker)}
                        className="flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 border border-transparent disabled:border-slate-700 px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-xl shadow-blue-900/20"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        {state.watchlist.some(i => i.ticker === state.currentAnalysis?.ticker) ? 'In Watchlist' : 'Add to Watchlist'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 border-l-2 border-blue-500 ml-1">Valuation</h3>
                    {state.currentAnalysis.metrics?.valuation?.map((m, i) => <MetricCard key={i} metric={m} />)}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 border-l-2 border-emerald-500 ml-1">Profitability</h3>
                    {state.currentAnalysis.metrics?.profitability?.map((m, i) => <MetricCard key={i} metric={m} />)}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 border-l-2 border-amber-500 ml-1">Efficiency</h3>
                    {state.currentAnalysis.metrics?.efficiency?.map((m, i) => <MetricCard key={i} metric={m} />)}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 border-l-2 border-indigo-500 ml-1">Management</h3>
                    {state.currentAnalysis.metrics?.management?.map((m, i) => <MetricCard key={i} metric={m} />)}
                  </div>
                </div>

                {/* Charts Section */}
                {state.currentAnalysis.historicalData && state.currentAnalysis.historicalData.length > 0 && (
                  <FinancialCharts data={state.currentAnalysis.historicalData} />
                )}

                {/* Risk Factors & Summary */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                  <div className="lg:col-span-2 space-y-8">
                    {/* Risks */}
                    <section className="bg-slate-900/40 border border-slate-800 p-8 rounded-3xl">
                      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                        <div className="p-2 bg-amber-500/10 rounded-lg">
                          <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                        </div>
                        Strategic Risk Factors
                      </h3>
                      <ul className="space-y-4">
                        {state.currentAnalysis.riskFactors?.map((risk, idx) => (
                          <li key={idx} className="flex gap-4 p-4 bg-slate-800/20 border border-slate-800/50 rounded-xl text-slate-300 text-sm leading-relaxed">
                            <span className="text-blue-500 font-bold"># {idx + 1}</span>
                            {risk}
                          </li>
                        ))}
                      </ul>
                    </section>

                    {/* Sources */}
                    {state.currentAnalysis.sources && state.currentAnalysis.sources.length > 0 && (
                      <section className="bg-slate-900/40 border border-slate-800 p-8 rounded-3xl">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Verified Financial Data Sources</h3>
                        <div className="flex flex-wrap gap-4">
                          {state.currentAnalysis.sources.map((src, i) => (
                            <a 
                              key={i} 
                              href={src.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-5 py-3 rounded-xl text-sm text-blue-400 flex items-center gap-3 transition-all group"
                            >
                              <svg className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                              {src.title}
                            </a>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>

                  {/* Personal Summary Editor */}
                  <div className="space-y-6">
                    <section className="bg-blue-600/5 border border-blue-500/20 p-8 rounded-3xl flex flex-col h-full ring-1 ring-blue-500/10">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-blue-400">Personal Thesis</h3>
                        <span className="text-[10px] text-slate-500 font-mono uppercase bg-slate-900 px-2 py-1 rounded">Private Notes</span>
                      </div>
                      <textarea
                        value={userSummary}
                        onChange={(e) => setUserSummary(e.target.value)}
                        placeholder="Write your investment thesis... Stored locally."
                        className="flex-1 bg-slate-950/50 border border-slate-800 rounded-2xl p-5 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 min-h-[300px] resize-none placeholder-slate-600 leading-relaxed"
                      />
                      <button 
                        onClick={saveSummary}
                        className="mt-6 w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-blue-900/30 active:scale-[0.98]"
                      >
                        Save Thesis to Watchlist
                      </button>
                    </section>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
