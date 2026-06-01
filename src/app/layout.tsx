import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DeepLevel Screen Share",
  description: "Secure Remote Support Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
