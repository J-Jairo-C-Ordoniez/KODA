"use client";

import type { ElementType } from "react";
import Link from "next/link";
import {
  CreditCardIcon,
  LifebuoyIcon,
  SignOutIcon,
  SlidersHorizontalIcon,
  StorefrontIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import UserAvatar from "@/shared/components/UserAvatar";

export interface AccountExtraMenuItem {
  label: string;
  icon: ElementType;
  onClick: () => void;
}

interface UserAccountMenuProps {
  userName: string;
  userSubtitle: string;
  avatarSeed: string;
  userImage?: string | null;
  storeUrl: string;
  showStoreLink?: boolean;
  showHelpLink?: boolean;
  extraMenuItems?: AccountExtraMenuItem[];
  onOpenPersonalization: () => void;
  onOpenProfile: () => void;
  onOpenSubscription?: () => void;
  onClose: () => void;
  onSignOut: () => void;
}

export default function UserAccountMenu({
  userName,
  userSubtitle,
  avatarSeed,
  userImage,
  storeUrl,
  showStoreLink = true,
  showHelpLink = true,
  extraMenuItems = [],
  onOpenPersonalization,
  onOpenProfile,
  onOpenSubscription,
  onClose,
  onSignOut,
}: UserAccountMenuProps) {
  const menuMain = [
    {
      label: "Personalización",
      icon: SlidersHorizontalIcon,
      onClick: () => {
        onClose();
        onOpenPersonalization();
      },
    },
    {
      label: "Perfil",
      icon: UserCircleIcon,
      onClick: () => {
        onClose();
        onOpenProfile();
      },
    },
    ...(onOpenSubscription
      ? [
          {
            label: "Suscripción",
            icon: CreditCardIcon,
            onClick: () => {
              onClose();
              onOpenSubscription();
            },
          },
        ]
      : []),
    ...extraMenuItems.map((item) => ({
      ...item,
      onClick: () => {
        onClose();
        item.onClick();
      },
    })),
  ];

  return (
    <>
      <header className="flex items-center gap-3 px-4 py-4 text-left">
        <UserAvatar
          name={avatarSeed}
          src={userImage}
          size={40}
          shape="circle"
          interactive={false}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold leading-tight tracking-[-0.025em] text-primary">
            {userName}
          </p>
          <p className="mt-1 truncate text-sm font-medium leading-tight text-foreground/55">
            {userSubtitle}
          </p>
        </div>
      </header>

      <nav aria-label="Opciones de cuenta" className="border-t border-primary/10 p-1.5">
        <ul className="space-y-0.5">
          {menuMain.map((item) => (
            <li key={item.label}>
              <button
                type="button"
                role="menuitem"
                onClick={item.onClick}
                className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium text-foreground/75 outline-offset-2 transition-colors hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
              >
                <item.icon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
          {showStoreLink && (
            <li>
              <Link
                href={storeUrl}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={onClose}
                className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-foreground/75 outline-offset-2 transition-colors hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
              >
                <StorefrontIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
                <span>Tienda</span>
              </Link>
            </li>
          )}
        </ul>
      </nav>

      <footer className="border-t border-primary/10 p-1.5">
        <ul className="space-y-0.5">
          {showHelpLink && (
            <li>
              <Link
                href="/help"
                role="menuitem"
                onClick={onClose}
                className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-foreground/75 outline-offset-2 transition-colors hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
              >
                <LifebuoyIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
                <span>Ayuda</span>
              </Link>
            </li>
          )}
          <li>
            <button
              type="button"
              role="menuitem"
              onClick={onSignOut}
              className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium text-red-700 outline-offset-2 transition-colors hover:bg-red-500/8 focus-visible:outline-2 focus-visible:outline-red-500"
            >
              <SignOutIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </li>
        </ul>
      </footer>
    </>
  );
}
