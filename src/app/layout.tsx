import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "채이의 오답노트 🐰",
  description: "AI가 유사 문제를 만들어주는 스마트 오답노트",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full bg-pink-50">{children}</body>
    </html>
  );
}
