import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@/styles/main.scss";

// Písmo z Voltu. Next ho stáhne při buildu a servíruje sám, prohlížeč tak nevolá Google.
// latin-ext kvůli české diakritice (ř, ů, ě).
const nunitoSans = Nunito_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-nunito-sans" });

export const metadata: Metadata = {
  title: "Půjčovna zařízení",
  description: "Půjčování firemních zařízení zaměstnancům",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className={nunitoSans.variable}>
      <body>{children}</body>
    </html>
  );
}
