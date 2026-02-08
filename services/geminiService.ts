
import { GoogleGenAI, Type } from "@google/genai";
import { CompanyAnalysis, MarketNews, TrendingStock } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    ticker: { type: Type.STRING },
    summary: { type: Type.STRING },
    currentPrice: { type: Type.STRING, description: "Latest stock price with currency symbol" },
    dailyChange: { type: Type.STRING, description: "Nominal change in price for the current/last session" },
    dailyChangePercent: { type: Type.STRING, description: "Percentage change for the session (e.g. +1.24%)" },
    metrics: {
      type: Type.OBJECT,
      properties: {
        valuation: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.STRING },
              trend: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["label", "value"]
          }
        },
        profitability: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.STRING },
              trend: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["label", "value"]
          }
        },
        efficiency: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.STRING },
              trend: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["label", "value"]
          }
        },
        management: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.STRING },
              trend: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["label", "value"]
          }
        }
      },
      required: ["valuation", "profitability", "efficiency", "management"]
    },
    historicalData: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          period: { type: Type.STRING },
          revenue: { type: Type.NUMBER },
          netIncome: { type: Type.NUMBER },
          margin: { type: Type.NUMBER }
        },
        required: ["period", "revenue", "netIncome", "margin"]
      }
    },
    riskFactors: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: ["name", "ticker", "summary", "currentPrice", "dailyChangePercent", "metrics", "historicalData", "riskFactors"]
};

const MARKET_OVERVIEW_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    news: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          source: { type: Type.STRING },
          time: { type: Type.STRING },
          url: { type: Type.STRING },
          sentiment: { type: Type.STRING, enum: ["positive", "negative", "neutral"] }
        },
        required: ["title", "summary", "source", "url"]
      }
    },
    trending: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          ticker: { type: Type.STRING },
          name: { type: Type.STRING },
          price: { type: Type.STRING },
          change: { type: Type.STRING }
        },
        required: ["ticker", "name", "price", "change"]
      }
    }
  },
  required: ["news", "trending"]
};

export async function analyzeCompany(query: string): Promise<CompanyAnalysis> {
  const model = "gemini-3-pro-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Analyze the financial performance and official statements of the company: ${query}. 
    MANDATORY: Use Yahoo Finance as the primary reference for financial statements and real-time quotes.
    
    RESEARCH TASKS:
    1. Get the current LIVE stock price and daily percentage gain/loss.
    2. Retrieve financial statements from the last 3-5 years.
    3. Provide EXACT values for revenue, net income, and market cap (avoid rounding to the nearest billion if possible, use high precision).
    4. Calculate valuation (P/E, EV/EBITDA), profitability (Net Margin, ROE), efficiency (Asset Turnover), and management metrics (ROIC, WACC). 
    
    Ensure all monetary values are formatted clearly with correct currency symbols. 
    Return data strictly in the requested JSON structure.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA
    }
  });

  const text = response.text;
  if (!text) throw new Error("No analysis generated");
  const data = JSON.parse(text);
  
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || "Financial Source",
    uri: chunk.web?.uri || "#"
  })) || [];

  return { ...data, sources };
}

export async function fetchMarketOverview(): Promise<{ news: MarketNews[], trending: TrendingStock[] }> {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Provide the latest top market news and current trending/popular stocks in the US market. 
    Focus on headlines from the last 24 hours. Include current prices for trending stocks. 
    Use Yahoo Finance and major news outlets as references via Google Search.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: MARKET_OVERVIEW_SCHEMA
    }
  });

  const text = response.text;
  if (!text) return { news: [], trending: [] };
  return JSON.parse(text);
}
