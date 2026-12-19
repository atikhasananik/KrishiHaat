import { apiFetch } from "./client";

export interface AdminStats {
  totalUsers: number;
  totalFarmers: number;
  totalBuyers: number;
  totalOrders: number;
  totalHarvests: number;
  pendingApprovals: number;
  totalRevenue: number;
}

export interface OperatorStats {
  totalHarvests: number;
  openHarvests: number;
  totalKgListed: number;
  totalKgSold: number;
  totalRevenue: number;
}

export interface UserStats {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  pendingOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}

export interface RevenueByCategory {
  category: string;
  revenue: number;
  orders: number;
}

export function getAdminStats() {
  return apiFetch<AdminStats>("/admin/stats");
}

export function getOperatorStats() {
  return apiFetch<OperatorStats>("/operator/stats");
}

export function getUserStats() {
  return apiFetch<UserStats>("/user/stats");
}

export function getRevenueChart() {
  return apiFetch<RevenueByCategory[]>("/admin/revenue-chart");
}
