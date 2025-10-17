import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { NavbarServer } from "@/components/navbar-server";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CreatorHub",
  description: "SaaS para creadores: membresías y contenido exclusivo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {/* Top navigation with theme toggle and auth actions */}
          <NavbarServer />
          <div className="min-h-screen">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
