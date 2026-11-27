import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "FRAME BY FRAME | MIL Photography Gallery",
  description: "A cinematic Media and Information Literacy performance task by Luke Del Rosario."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}