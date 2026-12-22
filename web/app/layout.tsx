import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "Player to Be Named Later" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <strong>PTBNL_</strong>
          <nav>
            <Link href="/">Home</Link>
            <Link href="/board">Trade board</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
