import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import LangProvider from "@/components/LangProvider";
import { getLang } from "@/lib/lang";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deutsch Journey",
  description: "German learning and Ausbildung planner",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection(); // the language comes from the settings in the database
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
