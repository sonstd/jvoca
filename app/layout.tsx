import type { Metadata } from "next";
import { IBM_Plex_Sans_KR, Klee_One } from "next/font/google";
import "./globals.css";

const plex = IBM_Plex_Sans_KR({
  variable: "--font-plex",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

// Textbook-style letterforms: kanji strokes look the way they are handwritten.
const klee = Klee_One({
  variable: "--font-klee",
  weight: ["400", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "JLPT 단어장", template: "%s · JLPT 단어장" },
  description: "N5부터 N3까지 JLPT 어휘를 외우고 테스트하는 단어장",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${plex.variable} ${klee.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
