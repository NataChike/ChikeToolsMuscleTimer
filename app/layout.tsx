import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

import "@/styles/global.css";
import "@/styles/Responsive.css";

import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import SidebarLeft from "@/components/layout/SidebarLeft/SidebarLeft";
import SidebarRight from "@/components/layout/SidebarRight/SidebarRight";

export const metadata: Metadata = {
  title: "マッスルタイマー | ちけの便利ツール",
  description: "筋トレに適したタイマーです。",
  keywords: ["筋トレ", "タイマー", "ツール", "便利"],
  alternates: {
    canonical: "https://chiketools.com/muscle-timer/",
  },
  openGraph: {
    title: "マッスルタイマー | ちけの便利ツール",
    description: "筋トレに適したタイマーです。",
    url: "https://chiketools.com/muscle-timer/",
    type: "website",
  },
  verification: {
    google: "dIrrBwLV2o-NdNuDC0CJnG01g4_RXQ8My1fXKS4EgAc",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <div className="d-flex flex-column min-vh-100">
          <Header />

          <main className="container-fluid flex-grow-1 row">
            <SidebarLeft />

            <div className="col-lg-8 col-12">
              {children}
            </div>

            <SidebarRight />
          </main>

          <Footer />
        </div>
      </body>
    </html>
  );
}