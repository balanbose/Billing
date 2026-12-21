export type ScreenName = "login" | "billing" | "dashboard" | "employees";

export interface Product {
  id: string;
  name: string;
  flavour: string;
  priceMinor: number;
  icon: string;
}

export interface Employee {
  id: string;
  name: string;
  role: "Admin" | "Manager" | "Cashier";
  branch: string;
  active: boolean;
}
