import type { Metadata, Viewport } from "next";
import "@fontsource/anuphan/thai-400.css";
import "@fontsource/anuphan/thai-500.css";
import "@fontsource/anuphan/thai-600.css";
import "@fontsource/anuphan/thai-700.css";
import "@fontsource/anuphan/latin-400.css";
import "@fontsource/anuphan/latin-500.css";
import "@fontsource/anuphan/latin-600.css";
import "@fontsource/anuphan/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "กล่องนี้มีอะไร",
  description: "สแกน QR ที่กล่อง แล้วดูรูปของที่อยู่ข้างใน",
  appleWebApp: { capable: true, title: "กล่องนี้มีอะไร", statusBarStyle: "default" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#F3EFE7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
