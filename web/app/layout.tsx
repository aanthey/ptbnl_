import Link from "next/link";
import type { ReactNode } from "react";
import "@fontsource/barlow-condensed/700.css";
import "./globals.css";
import { Account, AuthProvider } from "./auth";

export const metadata = { title: "Player to Be Named Later" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <header>
            <Link className="brand" href="/">PTBNL<span>_</span></Link>
            <nav>
              <Link href="/">Home</Link>
              <Link href="/board">Trade board</Link>
            </nav>
            <Account />
          </header>
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
