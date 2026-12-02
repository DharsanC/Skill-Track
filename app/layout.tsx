import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Skill Track — 12-Week AI Engineer Learning Plan",
  description:
    "A persistent, concept-aligned 12-week roadmap for aspiring AI Engineers with mentor share links and full data persistence.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%23000000'/><path d='M8 20l5-5 4 4 7-8' stroke='%23FFFFFF' stroke-width='2.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans bg-[var(--white)] text-[var(--black)] antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
