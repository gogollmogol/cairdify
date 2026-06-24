import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Це те, що буде написано на вкладці браузера
export const metadata: Metadata = {
  title: "Cairdify | Навчання з ШІ",
  description: "Вебзастосунок для самонавчання методом інтервальних повторень",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // lang="uk" - кажемо браузеру, що сайт українською
    <html
      lang="uk"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      {/* min-h-screen гарантує, що фон буде на всю висоту екрану */}
      <body
        className="min-h-screen bg-gray-50 text-gray-900 font-sans"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
