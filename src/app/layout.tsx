import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "APIモックデモ | Mockoon × MSW",
  description: "Mockoon と MSW を使ったAPIモックのデモ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
