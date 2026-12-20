import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ระบบคำนวณโหลดไฟฟ้าในบ้าน",
  description:
    "คำนวณกำลังไฟ (P), กระแส (I), ความต้านทาน (R), พลังงาน kWh/เดือน และค่าไฟ บาท/เดือน",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
