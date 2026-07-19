import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "زميل | Zameel - السوق القانوني العربي",
  description: "منصة زميل تربط المحامين وطلاب وخريجي الحقوق بمكاتب وشركات المحاماة. ابحث عن فرص عمل قانونية، تدريب، وتغطية جلسات.",
  keywords: [
    "زميل",
    "Zameel",
    "محامين",
    "فرص عمل للمحامين",
    "سوق قانوني",
    "مكاتب محاماة",
    "تدريب قانوني",
    "وظائف قانونية",
    "Legal marketplace Egypt",
    "Lawyers jobs",
  ],
  authors: [{ name: "Zameel Platform" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "زميل | Zameel - السوق القانوني العربي",
    description: "منصة تربط المحامين وطلاب الحقوق بفرص العمل في مكاتب المحاماة",
    url: "https://zameel.legal",
    siteName: "زميل | Zameel",
    type: "website",
    locale: "ar_EG",
  },
  twitter: {
    card: "summary_large_image",
    title: "زميل | Zameel - السوق القانوني العربي",
    description: "منصة تربط المحامين وطلاب الحقوق بفرص العمل في مكاتب المحاماة",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${cairo.variable} font-sans antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
