"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Shell from "./Shell";

export default function Frame({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path === "/coming-soon") return children;
  return <Shell>{children}</Shell>;
}
