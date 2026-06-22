import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Codeforces Training Tracker",
  description: "A personal competitive programming coach for Codeforces users.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
