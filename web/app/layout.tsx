import Link from "next/link";
import type { ReactNode } from "react";
import "@fontsource/barlow-condensed/700.css";
import "./globals.css";

export const metadata = { title: "Player to Be Named Later" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link className="brand" href="/">PTBNL<span>_</span></Link>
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
