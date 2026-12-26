import {
  HouseIcon,
  TShirtIcon,
  ShoppingBagIcon,
  AddressBookIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import type { ElementType } from "react";

export interface BusinessNavItem {
  id: string;
  label: string;
  href: string;
  icon: ElementType;
}

export const businessNavItems: BusinessNavItem[] = [
  { id: "summary", label: "Resumen", href: "/dashboard/business", icon: HouseIcon },
  { id: "products", label: "Productos", href: "/dashboard/business/products", icon: TShirtIcon },
  { id: "sales", label: "Ventas", href: "/dashboard/business/sales", icon: ShoppingBagIcon },
  { id: "customers", label: "Clientes", href: "/dashboard/business/customers", icon: AddressBookIcon },
  { id: "team", label: "Equipo", href: "/dashboard/business/team", icon: UsersThreeIcon },
];
