import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "STOX|NOW — Data intelligence applied to the stock market",
  description: "Read the stock market like in a pro terminal, convert growth potential into investment opportunity. Valuation against peers, ten-year history and a scored community, for 700+ listed tech companies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
