"use client";

import Link from "next/link";
import {
  CaretRightIcon,
  CreditCardIcon,
  LifebuoyIcon,
  SignOutIcon,
  SlidersHorizontalIcon,
  StorefrontIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import UserAvatar from "@/shared/components/UserAvatar";

interface UserAccountMenuProps {
  userName: string;
  userPlan: string;
  avatarSeed: string;
  userImage?: string | null;
  storeUrl: string;
  onOpenPersonalization: () => void;
  onOpenProfile: () => void;
  onOpenSubscription: () => void;
  onClose: () => void;
  onSignOut: () => void;
}

export default function UserAccountMenu({
  userName,
  userPlan,
  avatarSeed,
  userImage,
  storeUrl,
  onOpenPersonalization,
  onOpenProfile,
  onOpenSubscription,
  onClose,
  onSignOut,
}: UserAccountMenuProps) {
  return (
    <>
      {/* User & plan header */}
      <div className="flex items-center gap-3 px-4 py-3.5 text-left">
        <UserAvatar
          name={avatarSeed}
          src={userImage}
          size={40}
          shape="circle"
          interactive={false}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight tracking-tight text-primary sm:text-base">
            {userName}
          </p>
          <p className="mt-0.5 truncate text-xs font-medium leading-tight text-foreground/55">
            {userPlan}
          </p>
        </div>
      </div>

      {/* Main options */}
      <div className="flex flex-col gap-0.5 border-t border-primary/8 p-1.5">
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onOpenPersonalization();
          }}
          className="flex w-full cursor-pointer items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-normal leading-snug text-foreground/75 outline-offset-2 transition-colors duration-150 hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:text-base"
        >
          <SlidersHorizontalIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
          <span>Personalización</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onOpenProfile();
          }}
          className="flex w-full cursor-pointer items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-normal leading-snug text-foreground/75 outline-offset-2 transition-colors duration-150 hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:text-base"
        >
          <UserCircleIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
          <span>Perfil</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onOpenSubscription();
          }}
          className="flex w-full cursor-pointer items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-normal leading-snug text-foreground/75 outline-offset-2 transition-colors duration-150 hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:text-base"
        >
          <CreditCardIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
          <span>Suscripción</span>
        </button>

        <Link
          href={storeUrl}
          target="_blank"
          rel="noopener noreferrer"
          role="menuitem"
          onClick={onClose}
          className="flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-normal leading-snug text-foreground/75 outline-offset-2 transition-colors duration-150 hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:text-base"
        >
          <StorefrontIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
          <span>Tienda</span>
        </Link>
      </div>

      {/* Help & logout */}
      <div className="flex flex-col gap-0.5 border-t border-primary/8 p-1.5">
        <button
          type="button"
          role="menuitem"
          onClick={() => {}}
          className="flex w-full cursor-pointer items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-normal leading-snug text-foreground/75 outline-offset-2 transition-colors duration-150 hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:text-base"
        >
          <LifebuoyIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
          <span className="flex-1">Ayuda</span>
          <CaretRightIcon size={16} weight="regular" className="shrink-0 text-foreground/45" aria-hidden="true" />
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={onSignOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-normal leading-snug text-red-600 outline-offset-2 transition-colors duration-150 hover:bg-red-500/8 focus-visible:outline-2 focus-visible:outline-red-400 sm:text-base"
        >
          <SignOutIcon size={20} weight="regular" className="shrink-0" aria-hidden="true" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </>
  );
}
