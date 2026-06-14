import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SheetMind — AI Spreadsheet Assistant",
  description: "Transform your spreadsheets with plain English",
  viewport: "width=device-width, initial-scale=1, maximum-scale=5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover" />
      </head>
      <body>{children}</body>
    </html>
  );
}
