// Type definitions for the application
export type TiffinRecord = {
  id: string;
  type: 'morning' | 'night';
  amount: number;
  date: string;
  timestamp: number;
};

export type MonthlyReport = {
  month: string;
  morningTotal: number;
  nightTotal: number;
  grandTotal: number;
  morningCount: number;
  nightCount: number;
  averageCost: number;
};