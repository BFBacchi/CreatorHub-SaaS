"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  const pathname = usePathname();
  return (
    <nav className="sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold">CreatorHub</Link>
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className={pathname.startsWith("/dashboard") ? "underline" : ""}>Dashboard</Link>
          <Link href="/auth" className={pathname === "/auth" ? "underline" : ""}>Acceder</Link>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
