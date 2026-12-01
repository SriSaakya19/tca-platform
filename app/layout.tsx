
import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import Navbar from "../components/layout/Navbar";

export const metadata: Metadata = {
  title: "The Cricket Alchemist | TCA Cricket Intelligence",
  description:
    "Cricket, understood. Independent cricket intelligence for players, coaches and the game.",
  verification: {
    google: "uTMNjZbJb6EI9Mxb_WOUXOeJG4-1tkkiWfPRBD-3stQ",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>

        {children}
      </body>
    </html>
  );
}
