/**
 * Author: Kinjal Chowdhury
 * Date: 6-June-2024
 */
/**
 * Represents the root layout component for the application.
 * @param children - The child components to be rendered within the layout.
 * @returns The JSX element representing the root layout.
 */
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { PromptHistory } from "@/components/shared/PromptHistory";
import LeftSectionWrapper from "@/components/shared/chat/LeftSectionWrapper";
import SessionWrapper from "@/components/SessionWrapper";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI Sensing",
  description: "upload data and analyze it with AI Sensing",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} h-svh  flex flex-col overflow-hidden`}
      >
        <SessionWrapper>
          <Navbar />
          <div className="flex flex-col items-center justify-center gap-4 flex-grow">
            <div className="z-10 border rounded-lg w-full text-sm lg:flex h-[82.5vh]">
              <div className="flex justify-between w-full h-full">
                <div className="w-1/4 border-r-2">
                  <LeftSectionWrapper />
                </div>

                <div className="w-3/4 h-full">{children}</div>
              </div>
            </div>
          </div>
        </SessionWrapper>
      </body>
    </html>
  );
}