import {
  AddressBookIcon,
  ShoppingBagIcon,
  TShirtIcon,
} from "@phosphor-icons/react";
import type { DashboardNavItem } from "@/shared/components/dashboard-menu/types";

export const employeeNavItems: DashboardNavItem[] = [
  { id: "sales", label: "Ventas", href: "/dashboard/employee/sales", icon: ShoppingBagIcon },
  { id: "customers", label: "Clientes", href: "/dashboard/employee/customers", icon: AddressBookIcon },
  { id: "products", label: "Productos", href: "/dashboard/employee/products", icon: TShirtIcon },
];
