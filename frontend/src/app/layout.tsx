import type { Metadata } from "next";
import { Cairo, Changa } from "next/font/google";
import { AuthProvider } from "@/components/providers/auth-provider";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo"
});

const changa = Changa({
  subsets: ["arabic", "latin"],
  variable: "--font-changa",
  weight: ["500", "700"]
});

export const metadata: Metadata = {
  title: "Discord Control Center",
  description: "منصة عربية احترافية لإدارة سيرفرات Discord"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} ${changa.variable} font-[var(--font-cairo)]`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
