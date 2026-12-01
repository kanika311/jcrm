"use client";

import Link, { type LinkProps, useLinkStatus } from "next/link";
import { useState, type ReactNode } from "react";

export function LinkPendingSpinner({
  className = "w-3.5 h-3.5",
}: {
  className?: string;
}) {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return (
    <span
      aria-hidden="true"
      className={`inline-block rounded-full border-2 border-current border-t-transparent animate-spin shrink-0 ${className}`}
    />
  );
}

export function LinkPendingContent({
  idle,
  pendingContent,
}: {
  idle: ReactNode;
  pendingContent: ReactNode;
}) {
  const { pending } = useLinkStatus();
  return <>{pending ? pendingContent : idle}</>;
}

interface SmartNavLinkProps extends LinkProps {
  children: ReactNode;
  className?: string;
  hoverPrefetch?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  title?: string;
  "aria-label"?: string;
}

/**
 * Link wrapper supporting hover-only prefetching (to avoid stampeding the server
 * in large card grids) and automatic pending feedback via React/Next `useLinkStatus`.
 */
export default function SmartNavLink({
  hoverPrefetch = false,
  prefetch,
  onMouseEnter,
  onTouchStart,
  children,
  ...props
}: SmartNavLinkProps & {
  onMouseEnter?: React.MouseEventHandler<HTMLAnchorElement>;
  onTouchStart?: React.TouchEventHandler<HTMLAnchorElement>;
}) {
  const [activePrefetch, setActivePrefetch] = useState(false);

  const resolvedPrefetch = hoverPrefetch
    ? activePrefetch
      ? null
      : false
    : prefetch;

  return (
    <Link
      {...props}
      prefetch={resolvedPrefetch}
      onMouseEnter={(e) => {
        if (hoverPrefetch && !activePrefetch) setActivePrefetch(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        if (hoverPrefetch && !activePrefetch) setActivePrefetch(true);
        onTouchStart?.(e);
      }}
    >
      {children}
    </Link>
  );
}
