import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atlas Document Processor",
  description: "Upload, process, and analyze documents",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full max-w-full">
      <body className="h-full max-w-full antialiased">{children}</body>
    </html>
  );
}
