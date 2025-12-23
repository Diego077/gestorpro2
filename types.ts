
export enum PaymentStatus {
  PAID_CASH = 'A VISTA',
  PAID_CREDIT = 'CARTÃO', // Mantido para compatibilidade, mas o foco será nos dois abaixo
  PENDING_BILL = 'A PRAZO', // Antigo Boleto a Pagar, agora generalizado
  PENDING_CREDIT = 'PENDENTE'
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  originalQuantity?: number; // New: Tracks the quantity purchased to keep debt fixed even after sales
  costPrice: number;
  sellingPrice: number;
  paymentStatus: PaymentStatus;
  dueDate?: string; // For pending payments
  installments?: number; // New field for installment count (1-12)
  installmentsPaid?: number; // New field: How many installments have been paid
  dateAdded: string;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  deliveryDate?: string;
  deliveryTime?: string;
  hasAssembly: boolean;
  assemblyDate?: string;
  assemblyTime?: string;
}

export interface Sale {
  id: string;
  itemId: string | null; // Null if external sale
  itemName: string;
  quantity: number;
  salePrice: number; // Unit price at the moment of sale
  costPrice: number; // Unit cost at the moment of sale
  operationalCost?: number; // New: Shipping, taxes, fuel specific to this sale
  operationalCostDesc?: string; // New: Description of the cost
  total: number;
  profit: number; // (Sale * Qty) - (Cost * Qty) - OperationalCost
  date: string;
  type: 'STOCK' | 'EXTERNAL'; // Distinguish source
  customer?: CustomerDetails; // NEW: Customer and Delivery info
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export interface PersonalTransaction {
  id: string;
  description: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  date: string;
  isFixed: boolean; // Is it a recurring bill?
  endDate?: string; // Optional end date for recurring bills
  status: 'PAID' | 'PENDING';
  paymentMethod?: 'BANK' | 'CASH'; // New: Link to specific wallet
}

// NEW: Identical structure to PersonalTransaction but separated for logic/storage
export interface CompanyTransaction {
  id: string;
  description: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  date: string;
  isFixed: boolean;
  endDate?: string;
  status: 'PAID' | 'PENDING';
  paymentMethod?: 'BANK' | 'CASH'; 
}

export interface ShopSettings {
  name: string;
  address: string;
  phone: string;
  logoUrl?: string; // Base64 string for the image
  footerMessage?: string;
}

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  createdAt: string;
}

export interface DashboardStats {
  totalInvested: number; // Money stuck in inventory
  projectedRevenue: number; // Potential revenue from inventory
  projectedProfit: number; // Potential profit from inventory
  realizedRevenue: number; // Actual money in (Sales)
  realizedProfit: number; // Actual profit (Sales - Cost of goods sold - Operational Costs)
  
  // New Allocation Fields
  totalCostOfGoodsSold: number; // Money that must be saved to pay suppliers (Reposition Fund)
  reservedEmergency: number; // 15% of PROFIT (Growth, Investment, Emergency)
  reservedTax: number; // 4% of Revenue
  freeCashFlow: number; // What is actually free to spend

  totalExpenses: number; // General expenses (kept for legacy support if needed)
  netProfit: number; // Realized Profit - General Expenses
  totalPendingDebt: number;
  itemCount: number;
  salesCount: number;
  averageTicket: number; // New: Average Value per Sale
}

export interface AIAnalysisResult {
  summary: string;
  suggestions: string[];
  riskLevel: 'Baixo' | 'Médio' | 'Alto';
}