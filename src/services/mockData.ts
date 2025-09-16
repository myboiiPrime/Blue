// Vietnamese Stock Market Mock Data
export interface MockStockData {
  id: number;
  symbol: string;
  name: string;
  price: number;
  changeAmount: number;
  changePercent: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  marketCap?: number;
  industry?: string;
}

export interface MockOrderData {
  id: string;
  symbol: string;
  quantity: number;
  price: number;
  orderType: string;
  side: 'BUY' | 'SELL';
  status: 'PENDING' | 'FILLED' | 'CANCELLED' | 'PARTIAL';
  createdAt: string;
  updatedAt?: string;
}

export interface MockPortfolioData {
  id: string;
  symbol: string;
  quantity: number;
  purchasePrice: number;
  purchaseDate: string;
  currentValue: number;
  profitLoss: number;
  profitLossPercentage: number;
}

// Vietnamese Stock Symbols with realistic data
export const VIETNAMESE_STOCKS: MockStockData[] = [
  // Top Vietnamese Stocks
  {
    id: 1,
    symbol: 'VIC',
    name: 'Vingroup Joint Stock Company',
    price: 45200,
    changeAmount: -500,
    changePercent: -1.09,
    volume: 2543000,
    high: 46000,
    low: 44500,
    open: 45700,
    previousClose: 45700,
    marketCap: 195000000000,
    industry: 'Real Estate'
  },
  {
    id: 2,
    symbol: 'VHM',
    name: 'Vinhomes Joint Stock Company',
    price: 56800,
    changeAmount: 1200,
    changePercent: 2.16,
    volume: 1876000,
    high: 57500,
    low: 55600,
    open: 55600,
    previousClose: 55600,
    marketCap: 158000000000,
    industry: 'Real Estate'
  },
  {
    id: 3,
    symbol: 'VPB',
    name: 'Vietnam Prosperity Bank',
    price: 18700,
    changeAmount: 50,
    changePercent: 0.27,
    volume: 4615000,
    high: 18950,
    low: 18400,
    open: 18650,
    previousClose: 18650,
    marketCap: 52000000000,
    industry: 'Banking'
  },
  {
    id: 4,
    symbol: 'TCB',
    name: 'Techcombank',
    price: 24100,
    changeAmount: 300,
    changePercent: 1.26,
    volume: 3245000,
    high: 24400,
    low: 23800,
    open: 23800,
    previousClose: 23800,
    marketCap: 78000000000,
    industry: 'Banking'
  },
  {
    id: 5,
    symbol: 'BID',
    name: 'BIDV Bank',
    price: 46500,
    changeAmount: -200,
    changePercent: -0.43,
    volume: 1567000,
    high: 47000,
    low: 46200,
    open: 46700,
    previousClose: 46700,
    marketCap: 89000000000,
    industry: 'Banking'
  },
  {
    id: 6,
    symbol: 'CTG',
    name: 'Vietinbank',
    price: 32100,
    changeAmount: 400,
    changePercent: 1.26,
    volume: 2134000,
    high: 32500,
    low: 31700,
    open: 31700,
    previousClose: 31700,
    marketCap: 67000000000,
    industry: 'Banking'
  },
  {
    id: 7,
    symbol: 'MSN',
    name: 'Masan Group Corporation',
    price: 98000,
    changeAmount: -1500,
    changePercent: -1.51,
    volume: 892000,
    high: 100500,
    low: 97500,
    open: 99500,
    previousClose: 99500,
    marketCap: 34000000000,
    industry: 'Consumer Goods'
  },
  {
    id: 8,
    symbol: 'MWG',
    name: 'Mobile World Investment Corp',
    price: 47200,
    changeAmount: 900,
    changePercent: 1.95,
    volume: 1456000,
    high: 47800,
    low: 46300,
    open: 46300,
    previousClose: 46300,
    marketCap: 25000000000,
    industry: 'Retail'
  },
  {
    id: 9,
    symbol: 'FPT',
    name: 'FPT Corporation',
    price: 123500,
    changeAmount: 2500,
    changePercent: 2.07,
    volume: 735000,
    high: 124000,
    low: 121000,
    open: 121000,
    previousClose: 121000,
    marketCap: 36000000000,
    industry: 'Technology'
  },
  {
    id: 10,
    symbol: 'VNM',
    name: 'Vietnam Dairy Products',
    price: 175000,
    changeAmount: -2000,
    changePercent: -1.13,
    volume: 423000,
    high: 178000,
    low: 174000,
    open: 177000,
    previousClose: 177000,
    marketCap: 54000000000,
    industry: 'Food & Beverages'
  },
  {
    id: 11,
    symbol: 'HPG',
    name: 'Hoa Phat Group Joint Stock Company',
    price: 29000,
    changeAmount: 500,
    changePercent: 1.75,
    volume: 3456000,
    high: 29500,
    low: 28200,
    open: 28500,
    previousClose: 28500,
    marketCap: 42000000000,
    industry: 'Steel'
  },
  {
    id: 12,
    symbol: 'GAS',
    name: 'PetroVietnam Gas Joint Stock Corporation',
    price: 97000,
    changeAmount: 2000,
    changePercent: 2.11,
    volume: 567000,
    high: 98000,
    low: 95500,
    open: 95000,
    previousClose: 95000,
    marketCap: 28000000000,
    industry: 'Oil & Gas'
  },
  {
    id: 13,
    symbol: 'SAB',
    name: 'Sabeco - Vietnam Beverage',
    price: 160000,
    changeAmount: -5000,
    changePercent: -3.03,
    volume: 234000,
    high: 167000,
    low: 159000,
    open: 165000,
    previousClose: 165000,
    marketCap: 45000000000,
    industry: 'Beverages'
  },
  {
    id: 14,
    symbol: 'PLX',
    name: 'Petrolimex - Petro Vietnam',
    price: 43000,
    changeAmount: 1000,
    changePercent: 2.38,
    volume: 1234000,
    high: 43500,
    low: 41800,
    open: 42000,
    previousClose: 42000,
    marketCap: 18000000000,
    industry: 'Oil & Gas'
  },
  {
    id: 15,
    symbol: 'POW',
    name: 'PetroVietnam Power Corporation',
    price: 13000,
    changeAmount: 500,
    changePercent: 4.00,
    volume: 2345000,
    high: 13200,
    low: 12400,
    open: 12500,
    previousClose: 12500,
    marketCap: 15000000000,
    industry: 'Utilities'
  }
];

// Market Indices
export const VIETNAMESE_INDICES = [
  {
    name: 'VN-INDEX',
    value: 1234.56,
    change: -5.43,
    changePercent: -0.44,
    volume: '6,789 billion',
    lastUpdate: '10:15 AM'
  },
  {
    name: 'VN30',
    value: 1456.78,
    change: -8.21,
    changePercent: -0.56,
    volume: '2,345 billion',
    lastUpdate: '10:15 AM'
  },
  {
    name: 'HNX-INDEX',
    value: 234.56,
    change: 1.23,
    changePercent: 0.53,
    volume: '456 billion',
    lastUpdate: '10:15 AM'
  },
  {
    name: 'UPCOM',
    value: 89.12,
    change: 0.45,
    changePercent: 0.51,
    volume: '123 billion',
    lastUpdate: '10:15 AM'
  }
];

// Order Types
export const ORDER_TYPES = [
  { value: 'LO', label: 'LO (Limit Order)', description: 'Lệnh giới hạn' },
  { value: 'MP', label: 'MP (Market Price)', description: 'Lệnh thị trường' },
  { value: 'ATO', label: 'ATO (At The Open)', description: 'Lệnh khớp mở cửa' },
  { value: 'ATC', label: 'ATC (At The Close)', description: 'Lệnh khớp đóng cửa' },
  { value: 'MOK', label: 'MOK (Market or Kill)', description: 'Lệnh tại thị giá hoặc hủy' },
  { value: 'MAK', label: 'MAK (Market at Kill)', description: 'Lệnh tại thị giá và hủy' },
];

// Mock Portfolio Data
export const MOCK_PORTFOLIO: MockPortfolioData[] = [
  {
    id: '1',
    symbol: 'VIC',
    quantity: 100,
    purchasePrice: 43000,
    purchaseDate: '2024-01-15',
    currentValue: 4520000,
    profitLoss: 220000,
    profitLossPercentage: 5.12
  },
  {
    id: '2',
    symbol: 'VHM',
    quantity: 50,
    purchasePrice: 54000,
    purchaseDate: '2024-02-01',
    currentValue: 2840000,
    profitLoss: 140000,
    profitLossPercentage: 5.19
  },
  {
    id: '3',
    symbol: 'VPB',
    quantity: 200,
    purchasePrice: 17500,
    purchaseDate: '2024-01-20',
    currentValue: 3740000,
    profitLoss: 240000,
    profitLossPercentage: 6.86
  },
  {
    id: '4',
    symbol: 'TCB',
    quantity: 100,
    purchasePrice: 23000,
    purchaseDate: '2024-03-01',
    currentValue: 2410000,
    profitLoss: 110000,
    profitLossPercentage: 4.78
  },
  {
    id: '5',
    symbol: 'FPT',
    quantity: 30,
    purchasePrice: 115000,
    purchaseDate: '2024-02-15',
    currentValue: 3705000,
    profitLoss: 255000,
    profitLossPercentage: 7.39
  },
  {
    id: '6',
    symbol: 'BID',
    quantity: 150,
    purchasePrice: 48000,
    purchaseDate: '2023-12-10',
    currentValue: 6975000,
    profitLoss: -225000,
    profitLossPercentage: -3.13
  },
  {
    id: '7',
    symbol: 'CTG',
    quantity: 80,
    purchasePrice: 30500,
    purchaseDate: '2024-01-05',
    currentValue: 2568000,
    profitLoss: 128000,
    profitLossPercentage: 5.25
  },
  {
    id: '8',
    symbol: 'MSN',
    quantity: 25,
    purchasePrice: 102000,
    purchaseDate: '2023-11-20',
    currentValue: 2450000,
    profitLoss: -100000,
    profitLossPercentage: -3.92
  },
  {
    id: '9',
    symbol: 'MWG',
    quantity: 120,
    purchasePrice: 45000,
    purchaseDate: '2024-02-28',
    currentValue: 5664000,
    profitLoss: 264000,
    profitLossPercentage: 4.89
  },
  {
    id: '10',
    symbol: 'VNM',
    quantity: 40,
    purchasePrice: 180000,
    purchaseDate: '2023-10-15',
    currentValue: 7000000,
    profitLoss: -200000,
    profitLossPercentage: -2.78
  },
  {
    id: '11',
    symbol: 'HPG',
    quantity: 300,
    purchasePrice: 28500,
    purchaseDate: '2024-01-30',
    currentValue: 8700000,
    profitLoss: 150000,
    profitLossPercentage: 1.75
  },
  {
    id: '12',
    symbol: 'GAS',
    quantity: 60,
    purchasePrice: 95000,
    purchaseDate: '2023-12-05',
    currentValue: 5820000,
    profitLoss: 120000,
    profitLossPercentage: 2.11
  },
  {
    id: '13',
    symbol: 'SAB',
    quantity: 80,
    purchasePrice: 165000,
    purchaseDate: '2024-03-10',
    currentValue: 12800000,
    profitLoss: -400000,
    profitLossPercentage: -3.03
  },
  {
    id: '14',
    symbol: 'PLX',
    quantity: 200,
    purchasePrice: 42000,
    purchaseDate: '2024-02-20',
    currentValue: 8600000,
    profitLoss: 200000,
    profitLossPercentage: 2.38
  },
  {
    id: '15',
    symbol: 'POW',
    quantity: 150,
    purchasePrice: 12500,
    purchaseDate: '2023-11-30',
    currentValue: 1950000,
    profitLoss: 75000,
    profitLossPercentage: 4.00
  }
];

// Mock Open Orders
export const MOCK_OPEN_ORDERS: MockOrderData[] = [
  {
    id: 'ORD001',
    symbol: 'VIC',
    quantity: 100,
    price: 44000,
    orderType: 'LO',
    side: 'BUY',
    status: 'PENDING',
    createdAt: '2024-01-15T09:15:00Z'
  },
  {
    id: 'ORD002',
    symbol: 'VHM',
    quantity: 50,
    price: 58000,
    orderType: 'LO',
    side: 'SELL',
    status: 'PENDING',
    createdAt: '2024-01-15T10:30:00Z'
  },
  {
    id: 'ORD003',
    symbol: 'VPB',
    quantity: 100,
    price: 19000,
    orderType: 'ATO',
    side: 'BUY',
    status: 'PENDING',
    createdAt: '2024-01-15T08:45:00Z'
  }
];

// Foreign Trading Data
export const FOREIGN_TRADING_DATA = {
  netBuy: 245600000000, // 245.6 billion VND
  totalBuy: 1234500000000, // 1,234.5 billion VND
  totalSell: 988900000000, // 988.9 billion VND
  topForeignBuy: [
    { symbol: 'VIC', volume: 456000, value: 20563200000 },
    { symbol: 'VHM', volume: 234000, value: 13299200000 },
    { symbol: 'VPB', volume: 567000, value: 10603900000 }
  ],
  topForeignSell: [
    { symbol: 'MSN', volume: 123000, value: 12054000000 },
    { symbol: 'MWG', volume: 234000, value: 11044800000 },
    { symbol: 'TCB', volume: 345000, value: 8314500000 }
  ]
};

// Market Liquidity Data
export const MARKET_LIQUIDITY = {
  totalValue: 12456000000000, // 12,456 billion VND
  totalVolume: 456700000, // 456.7 million shares
  avgPrice: 27284, // VND per share
  transactions: 234567,
  advancedStocks: 156,
  declinedStocks: 234,
  unchangedStocks: 67,
  ceilingStocks: 12,
  floorStocks: 8
};

// Market News (Vietnamese)
export const MARKET_NEWS = [
  {
    id: 1,
    title: 'VN-Index tăng điểm nhờ nhóm cổ phiếu ngân hàng',
    summary: 'Nhóm cổ phiếu ngân hàng dẫn dắt thị trường tăng điểm với VPB, TCB, CTG đều tăng mạnh...',
    time: '09:30 AM',
    category: 'Market'
  },
  {
    id: 2,
    title: 'Dòng tiền ngoại tiếp tục rót vào thị trường',
    summary: 'Khối ngoại mua ròng 245.6 tỷ đồng trong phiên sáng, tập trung vào nhóm bluechips...',
    time: '10:15 AM',
    category: 'Foreign'
  },
  {
    id: 3,
    title: 'VIC công bố kết quả kinh doanh quý 3 khả quan',
    summary: 'Vingroup ghi nhận doanh thu tăng 15% so với cùng kỳ năm trước...',
    time: '08:45 AM',
    category: 'Corporate'
  },
  {
    id: 4,
    title: 'FPT ký hợp đồng lớn với đối tác Nhật Bản',
    summary: 'Hợp đồng trị giá 50 triệu USD dự kiến sẽ đóng góp tích cực vào kết quả kinh doanh...',
    time: '11:20 AM',
    category: 'Corporate'
  }
];

// User Account Data
export const MOCK_USER_ACCOUNT = {
  accountNumber: '1234567890',
  fullName: 'Nguyễn Văn A',
  email: 'nguyenvana@email.com',
  phone: '+84 901 234 567',
  buyingPower: 125000000, // 125 million VND
  totalAssets: 18500000000, // 18.5 billion VND
  cash: 125000000,
  stockValue: 17125000000,
  profitLoss: 1250000000,
  profitLossPercent: 7.24,
  marginUsed: 0,
  marginAvailable: 50000000
};

// Helper function to generate random price movement
export const generateRandomPriceChange = (basePrice: number, volatility = 0.02) => {
  const change = (Math.random() - 0.5) * 2 * volatility * basePrice;
  return {
    newPrice: Math.max(basePrice + change, basePrice * 0.8), // Minimum 80% of base price
    change: change,
    changePercent: (change / basePrice) * 100
  };
};

// Helper function to get stock by symbol
export const getStockBySymbol = (symbol: string): MockStockData | undefined => {
  return VIETNAMESE_STOCKS.find(stock => stock.symbol === symbol);
};

// Helper function to simulate real-time price updates
export const simulateRealTimePrice = (stock: MockStockData): MockStockData => {
  const { newPrice, change, changePercent } = generateRandomPriceChange(stock.previousClose, 0.015);
  
  return {
    ...stock,
    price: Math.round(newPrice),
    changeAmount: Math.round(change),
    changePercent: Math.round(changePercent * 100) / 100,
    high: Math.max(stock.high, newPrice),
    low: Math.min(stock.low, newPrice),
    volume: stock.volume + Math.floor(Math.random() * 10000)
  };
};

// Function to get top gainers
export const getTopGainers = (count = 5): MockStockData[] => {
  return VIETNAMESE_STOCKS
    .filter(stock => stock.changePercent > 0)
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, count);
};

// Function to get top losers
export const getTopLosers = (count = 5): MockStockData[] => {
  return VIETNAMESE_STOCKS
    .filter(stock => stock.changePercent < 0)
    .sort((a, b) => a.changePercent - b.changePercent)
    .slice(0, count);
};

// Function to get top volume
export const getTopVolume = (count = 5): MockStockData[] => {
  return VIETNAMESE_STOCKS
    .sort((a, b) => b.volume - a.volume)
    .slice(0, count);
};
