import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const BASE_URL = 'https://blue-zc5q.onrender.com'

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, logout user
      await AsyncStorage.removeItem('token');
      // You might want to trigger a logout event here
    }
    return Promise.reject(error);
  }
);

// Export the api instance for use in services
export { api };

// Interfaces
export interface UserStockDto {
  id: string;
  symbol: string;
  quantity: number;
  purchasePrice: number;
  purchaseDate: string;
  currentValue: number;
  profitLoss: number;
  profitLossPercentage: number;
}

export interface UserDto {
  id: string;
  fullName: string;
  email: string;
  createdAt?: string;
}

export interface CandlestickData {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type TimeRange = '1day' | '1week' | '30days';
export type DataInterval = '5min' | '60min' | 'daily';

export const userService = {
  getUserProfile: () => api.get<UserDto>('/api/users/profile'),
};

// Network timeout utility
export const withTimeout = <T>(promise: Promise<T>, timeoutMs: number = 10000): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => 
      setTimeout(() => reject(new Error('Network timeout')), timeoutMs)
    )
  ]);
};

// Add new interfaces for the backend integration
// Order enums to match backend
export enum OrderType {
  NORMAL = 'NORMAL',
  STOP = 'STOP',
  STOP_LIMIT = 'STOP_LIMIT',
  TRAILING_STOP = 'TRAILING_STOP',
  TRAILING_STOP_LIMIT = 'TRAILING_STOP_LIMIT',
  OCO = 'OCO',
  GTD = 'GTD',
  STOP_LOSS_TAKE_PROFIT = 'STOP_LOSS_TAKE_PROFIT'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  FILLED = 'FILLED',
  PARTIALLY_FILLED = 'PARTIALLY_FILLED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED'
}

export enum OrderSide {
  BUY = 'BUY',
  SELL = 'SELL'
}

// User and Stock interfaces for Order references
export interface UserReference {
  id: number;
  email: string;
  fullName: string;
}

export interface StockReference {
  id: number;
  symbol: string;
  name: string;
  price: number;
}

// Updated OrderDto to match backend Order model
export interface OrderDto {
  id?: number;
  user?: UserReference;
  stock?: StockReference;
  symbol: string;
  quantity: number;
  price: number;
  triggerPrice?: number;
  orderType: OrderType;
  status: OrderStatus;
  orderSide: OrderSide;
  trailingAmount?: number;
  expiryDate?: string;
  createdAt?: string;
  updatedAt?: string;
  filledAt?: string;
}

export interface MarketDataDto {
  indices: any[];
  activeStocks: any[];
  topGainers: any[];
  topLosers: any[];
  netFlow?: any;
  industryHeatmap?: any[];
  majorImpactStocks?: any[];
  marketMovers?: any[];
  foreignTrading?: any;
  marketLiquidity?: any;
}

export interface StockSearchDto {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  industry?: string;
  marketCap?: number;
}

// Order type mapping helper
export const getOrderTypeFromString = (orderTypeString: string): OrderType => {
  const mapping: { [key: string]: OrderType } = {
    'Normal Order': OrderType.NORMAL,
    'Stop Order': OrderType.STOP,
    'Stop Limit': OrderType.STOP_LIMIT,
    'Trailing Stop': OrderType.TRAILING_STOP,
    'OCO': OrderType.OCO,
    'GTD': OrderType.GTD
  };
  return mapping[orderTypeString] || OrderType.NORMAL;
};

// 2. Advanced Order Types Service
export const tradingService = {
  // Unified order placement using the main endpoint
  placeOrder: (orderData: Partial<OrderDto>, userId: number) => 
    api.post<OrderDto>('/trading/orders', orderData, { params: { userId } }),
  
  // Convenience methods for specific order types
  placeNormalOrder: (orderData: {symbol: string, quantity: number, price: number, orderSide: OrderSide}, userId: number) => {
    const order: Partial<OrderDto> = {
      ...orderData,
      orderType: OrderType.NORMAL
    };
    return tradingService.placeOrder(order, userId);
  },
  
  placeStopOrder: (orderData: {symbol: string, quantity: number, triggerPrice: number, orderSide: OrderSide}, userId: number) => {
    const order: Partial<OrderDto> = {
      ...orderData,
      orderType: OrderType.STOP
    };
    return tradingService.placeOrder(order, userId);
  },
  
  placeStopLimitOrder: (orderData: {symbol: string, quantity: number, triggerPrice: number, price: number, orderSide: OrderSide}, userId: number) => {
    const order: Partial<OrderDto> = {
      ...orderData,
      orderType: OrderType.STOP_LIMIT
    };
    return tradingService.placeOrder(order, userId);
  },
  
  placeTrailingStopOrder: (orderData: {symbol: string, quantity: number, trailingAmount: number, orderSide: OrderSide}, userId: number) => {
    const order: Partial<OrderDto> = {
      ...orderData,
      orderType: OrderType.TRAILING_STOP
    };
    return tradingService.placeOrder(order, userId);
  },
  
  placeOCOOrder: (orderData: {symbol: string, quantity: number, triggerPrice: number, price: number, orderSide: OrderSide}, userId: number) => {
    const order: Partial<OrderDto> = {
      ...orderData,
      orderType: OrderType.OCO
    };
    return tradingService.placeOrder(order, userId);
  },
  
  placeGTDOrder: (orderData: {symbol: string, quantity: number, price: number, orderSide: OrderSide, expiryDate: string}, userId: number) => {
    const order: Partial<OrderDto> = {
      ...orderData,
      orderType: OrderType.GTD
    };
    return tradingService.placeOrder(order, userId);
  },
  
  // Order management - Fixed endpoints
  getUserOrders: (userId: number) => 
    api.get<OrderDto[]>('/trading/orders', { params: { userId } }),
  
  getOpenOrders: (userId: number) => 
    api.get<OrderDto[]>('/trading/orders/open', { params: { userId } }),
  
  getOrdersByType: (userId: number, orderType: OrderType) => 
    api.get<OrderDto[]>(`/trading/orders/type/${orderType}`, { params: { userId } }),
  
  getOrdersByStatus: (userId: number, status: OrderStatus) => 
    api.get<OrderDto[]>(`/trading/orders/status/${status}`, { params: { userId } }),
  
  getOrdersByStatusAndType: (userId: number, status: OrderStatus, orderType: OrderType) => 
    api.get<OrderDto[]>(`/trading/orders/status/${status}/type/${orderType}`, { params: { userId } }),
  
  getOrderById: (userId: number, orderId: number) => 
    api.get<OrderDto>(`/trading/orders/${orderId}`, { params: { userId } }),
  
  cancelOrder: (userId: number, orderId: number) => 
    api.post(`/trading/orders/${orderId}/cancel`, null, { params: { userId } })
};

export const marketAnalyticsService = {
  // Dashboard market data
  getMarketData: () => api.get<MarketDataDto>('/dashboard/market-data'),
  
  // Market overview with backend data
  getMarketOverview: () => api.get('/api/market-overview'),
  
  // Stocks by industry
  getStocksByIndustry: (industry: string) => api.get(`/stocks/by-industry/${industry}`),
  
  // Stocks by market cap
  getStocksByMarketCap: (params: {minMarketCap?: number, maxMarketCap?: number}) => 
    api.get('/stocks/by-market-cap', { params: { min: params.minMarketCap || 0, max: params.maxMarketCap || 1000000000000 } }),
  
  // Market indices (from MarketService) - Fixed endpoint
  getMarketIndices: () => api.get('/market/indices'),
  
  // Net flow data - Fixed endpoint
  getNetFlow: () => api.get('/market/netflow'),
  
  // Industry heatmap - Fixed endpoint
  getIndustryHeatmap: () => api.get('/market/heatmap'),
  
  // Major impact stocks - Fixed endpoint
  getMajorImpactStocks: () => api.get('/market/impact-stocks'),
  
  // Market movers
  getMarketMovers: () => api.get('/market/movers'),
  
  // Foreign trading data - Fixed endpoint
  getForeignTradingData: () => api.get('/market/foreign-trading'),
  
  // Market liquidity
  getMarketLiquidity: () => api.get('/market/liquidity')
};

// 4. Stock Service for charts and historical data
export const stockService = {
  getHistoricalData: (symbol: string, timeRange: TimeRange): Promise<CandlestickData[]> => 
    api.get<CandlestickData[]>(`/stocks/${symbol}/historical`, { params: { timeRange } }).then(res => res.data),
  
  getMarketOverview: (): Promise<any[]> => 
    api.get('/stocks/market-overview').then(res => res.data),
  
  getMarketOverviewWithHistory: (timeRange: TimeRange): Promise<{symbol: string, data: CandlestickData[]}[]> => 
    api.get('/stocks/market-overview-history', { params: { timeRange } }).then(res => res.data),
  
  getStockQuote: (symbol: string): Promise<any> => 
    api.get(`/stocks/${symbol}/quote`).then(res => res.data)
};

// 6. Enhanced Search Service
export const enhancedSearchService = {
  // Backend stock search
  searchStocks: (query: string) => api.get<StockSearchDto[]>(`/stocks/search?query=${encodeURIComponent(query)}`),
  
  // Get all stocks
  getAllStocks: () => api.get<StockSearchDto[]>('/stocks'),
  
  // Get stock details
  getStockDetails: (symbol: string) => api.get(`/stocks/${symbol}`)
};

// Replace the mock userStockService with real backend integration
// Fixed Portfolio Service
export const realPortfolioService = {
  getUserPortfolio: async (): Promise<{data: UserStockDto[]}> => {
    try {
      const response = await api.get('/user-stocks/portfolio');
      return { data: response.data };
    } catch (error) {
      console.error('Error fetching portfolio:', error);
      throw error;
    }
  },
  
  buyStock: async (symbol: string, quantity: number): Promise<{data: UserStockDto}> => {
    try {
      const response = await api.post('/user-stocks/buy', null, {
        params: { symbol, quantity }
      });
      return { data: response.data };
    } catch (error) {
      console.error('Error buying stock:', error);
      throw error;
    }
  },
  
  sellStock: async (symbol: string, quantity: number): Promise<{data: UserStockDto}> => {
    try {
      const response = await api.post('/user-stocks/sell', null, {
        params: { symbol, quantity }
      });
      return { data: response.data };
    } catch (error) {
      console.error('Error selling stock:', error);
      throw error;
    }
  }
};

// Enhanced User Service with correct endpoints
export const enhancedUserService = {
  getUserProfile: () => 
    api.get<UserDto>('/users/profile'),
  
  getUserById: (userId: number) => 
    api.get<UserDto>(`/users/${userId}`),
  
  updateUser: (userId: number, userData: Partial<UserDto>) => 
    api.put<UserDto>(`/users/${userId}`, userData),
  
  deleteUser: (userId: number) => 
    api.delete<string>(`/users/${userId}`)
};

// Watchlist interfaces
export interface WatchlistDto {
  id: string;
  name: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WatchlistItemDto {
  id: string;
  stockId: string;
  symbol: string;
  addedAt: string;
}

// Fixed Watchlist Service
export const watchlistService = {
  createWatchlist: (watchlistData: {name: string, description?: string}, userId: number) => 
    api.post<WatchlistDto>('/watchlists', watchlistData, { params: { userId } }),
  
  getUserWatchlists: (userId: number) => 
    api.get<WatchlistDto[]>('/watchlists', { params: { userId } }),
  
  getWatchlistById: (watchlistId: string, userId: number) => 
    api.get<WatchlistDto>(`/watchlists/${watchlistId}`, { params: { userId } }),
  
  updateWatchlist: (watchlistId: string, watchlistData: {name?: string, description?: string}, userId: number) => 
    api.put<WatchlistDto>(`/watchlists/${watchlistId}`, watchlistData, { params: { userId } }),
  
  deleteWatchlist: (watchlistId: string, userId: number) => 
    api.delete(`/watchlists/${watchlistId}`, { params: { userId } }),
  
  addStockToWatchlist: (watchlistId: string, stockId: number, userId: number) => 
    api.post<WatchlistItemDto>(`/watchlists/${watchlistId}/stocks`, null, { 
      params: { stockId, userId } 
    }),
  
  removeStockFromWatchlist: (watchlistId: string, stockItemId: string, userId: number) => 
    api.delete(`/watchlists/${watchlistId}/stocks/${stockItemId}`, { params: { userId } }),
  
  getWatchlistItems: (watchlistId: string, userId: number) => 
    api.get<WatchlistItemDto[]>(`/watchlists/${watchlistId}/stocks`, { params: { userId } })
};

// Authentication interfaces
export interface SignupRequest {
  email: string;
  username: string;
  password: string;
  mobile?: string;
}

export interface SigninRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  jwt?: string;
  message: string;
}

export interface ChangePasswordRequest {
  email: string;
  newPassword: string;
}

// Enhanced Authentication Service
export const authService = {
  signup: (userData: SignupRequest) => 
    api.post<AuthResponse>('/auth/signup', userData),
  
  signin: (credentials: SigninRequest) => 
    api.post<AuthResponse>('/auth/signin', credentials),
  
  verifyEmail: (token: string) => 
    api.get<string>(`/auth/verify?token=${token}`),
  
  forgotPassword: (email: string) => 
    api.post<AuthResponse>('/auth/forgot-password', { email }),
  
  changePassword: (data: ChangePasswordRequest) => 
    api.post<AuthResponse>('/auth/change-password', data),
  
  verifyPasswordChange: (token: string) => 
    api.get<string>(`/auth/verify-password-change?token=${token}`)
};
