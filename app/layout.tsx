import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Зураг хэвлэх",
  description: "Олон зургийг нэг A4 цаасны хоёр талд хэвлэх",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="mn"><body>{children}</body></html>;
}
