import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Equipment Monitor", template: "%s | Equipment Monitor" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/equipment">Equipment</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
