"use client";

import { Avatar, AvatarFallback, AvatarImage, type FacehashProps } from "facehash";
import { cn } from "@/shared/utils/cn";

const KODA_AVATAR_COLOR_CLASSES = [
  "bg-zinc-900 text-zinc-50",
  "bg-gradient-to-br from-rose-200 via-indigo-200 to-teal-200 text-zinc-900",
  "bg-gradient-to-br from-amber-200 via-orange-200 to-rose-200 text-zinc-900",
  "bg-gradient-to-br from-emerald-200 via-teal-200 to-cyan-200 text-zinc-900",
  "bg-gradient-to-br from-violet-200 via-fuchsia-200 to-pink-200 text-zinc-900",
  "bg-stone-900 text-amber-200",
];

interface UserAvatarProps {
  name: string;
  src?: string | null;
  size?: number;
  shape?: "squircle" | "circle";
  enableBlink?: boolean;
  interactive?: boolean;
  showInitial?: boolean;
  variant?: FacehashProps["variant"];
  className?: string;
}

/**
 * Displays a user's photo when available and falls back to a deterministic
 * minimalist Facehash character avatar.
 */
export default function UserAvatar({
  name,
  src,
  size = 36,
  shape = "squircle",
  enableBlink = true,
  interactive = true,
  showInitial = false,
  variant = "gradient",
  className,
}: UserAvatarProps) {
  const seed = name.trim() || "Koda";
  const radiusClass =
    shape === "circle" ? "rounded-full" : size >= 44 ? "rounded-2xl" : "rounded-xl";

  return (
    <Avatar
      style={{ width: size, height: size }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-primary/10 bg-primary/5 select-none",
        radiusClass,
        className
      )}
    >
      {src ? <AvatarImage src={src} alt={name} /> : null}
      <AvatarFallback
        name={seed}
        facehash
        facehashProps={{
          variant,
          intensity3d: "subtle",
          interactive,
          showInitial,
          enableBlink,
          colorClasses: KODA_AVATAR_COLOR_CLASSES,
        }}
      />
    </Avatar>
  );
}
