import type { ComponentProps, ReactNode } from "react";
import { vi } from "vitest";

export interface MockRouter {
  push: ReturnType<typeof vi.fn>;
  replace: ReturnType<typeof vi.fn>;
  refresh: ReturnType<typeof vi.fn>;
  back: ReturnType<typeof vi.fn>;
  forward: ReturnType<typeof vi.fn>;
  prefetch: ReturnType<typeof vi.fn>;
}

export function createMockRouter(overrides: Partial<MockRouter> = {}): MockRouter {
  return {
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
    ...overrides,
  };
}

export function MockNextLink({
  href,
  children,
  ...props
}: Omit<ComponentProps<"a">, "href"> & {
  href: string | { pathname?: string };
  children: ReactNode;
}) {
  const resolvedHref = typeof href === "string" ? href : (href.pathname ?? "#");
  return (
    <a href={resolvedHref} {...props}>
      {children}
    </a>
  );
}

export function MockNextImage({
  src,
  alt,
  fill: _fill,
  priority: _priority,
  ...props
}: Omit<ComponentProps<"img">, "src"> & {
  src: string | { src: string };
  alt: string;
  fill?: boolean;
  priority?: boolean;
}) {
  void _fill;
  void _priority;
  const resolvedSrc = typeof src === "string" ? src : src.src;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={resolvedSrc} alt={alt} {...props} />;
}
