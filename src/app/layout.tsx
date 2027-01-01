import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cramgineer — VTU Notes, Made Simple",
  description: "Affordable, module-wise VTU notes for 3rd and 5th semester students.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
