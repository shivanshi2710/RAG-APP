/**
 * Author: Kinjal Chowdhury
 * Date: 18-June-2024
 */
/**
 * A layout component for the chat feature.
 * Renders a resizable panel group with a prompt history panel and a chat panel.
 * @param {ChatLayoutProps} props - The component props.
 * @returns {JSX.Element} The rendered component.
 */
"use client";

import { ChatMainSection } from "./ChatMainSection";
/**
 * Props for the ChatLayout component.
 */
interface ChatLayoutProps {
  chatWindowId: string;
  chatHistory: ChatHistoryResponse[];
  windowTitle: string;
}

interface ChatWindowResponse {
  id: string;
  window_name: string;
}

interface ChatHistoryResponse {
  message: string;
  type: "human" | "bot";
}

export const ChatLayout = ({
  chatWindowId,
  chatHistory,
  windowTitle,
}: ChatLayoutProps) => {
  return (
    <ChatMainSection
      messages={chatHistory}
      chatWindowId={chatWindowId}
      chatWindowTitle={windowTitle}
    />
  );
};