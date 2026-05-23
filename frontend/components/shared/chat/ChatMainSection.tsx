/**
 * Author: Kinjal Chowdhury
 * Date: 16-June-2024
 */
"use client";
import { Message, LoggedInUser } from "@/app/data";
import ChatTopbar from "./chat-topbar";
import { Conversation } from "./Conversation";
import { useState } from "react";
import { getChatResponse } from "@/lib/actions/chat.actions";
import { useOptimistic } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useSession } from "next-auth/react";
/**
 * Props for the Chat component.
 */
interface ChatProps {
  messages?: Message[] | undefined; // Array of messages
  chatWindowId: string;
  chatWindowTitle: string;
}

/**
 * Chat component that displays a chat interface.
 * @param {ChatProps} props - The props for the Chat component.
 * @returns {JSX.Element} The rendered Chat component.
 */

export function ChatMainSection({
  messages,
  chatWindowId,
  chatWindowTitle,
}: ChatProps): JSX.Element {
  const { data: session } = useSession();
  const [optimisticMessage, setOptimisticMessage] = useState<Message[]>(
    messages ?? []
  )

  const router = useRouter();

  const [loading, setLoading] = useState(false);
  let response: Message;

  /**
   * Sends a new message and updates the chat state.
   * @param {Message} newMessage - The new message to send.
   * @returns {Promise<void>} A Promise that resolves when the message is sent.
   */
  const sendMessage = async (newMessage: Message): Promise<void> => {
    setOptimisticMessage([...optimisticMessage, newMessage]);
    setLoading(true);
    const formData = new FormData();
    formData.append("query", newMessage.message);
    formData.append("user_email", session?.user?.email!);
    formData.append("session_id", chatWindowId);
    if (newMessage?.files?.[0]) {
      formData.append("files", newMessage.files[0]);
    }
    const data = await getChatResponse(formData);
  
    if (!chatWindowId && data?.session_id) {
      router.push(`/${data.session_id}`);
      router.refresh();
    }
    response = {
      type: "bot",
      message: data?.answer,
    };
    setOptimisticMessage((prevstate) => [...prevstate, response]);
    setLoading(false);
  };


  return (
    <div className="flex flex-col justify-between w-full h-full">
      <ChatTopbar chatWindowId={chatWindowId} chatTitle={chatWindowTitle} session={session}/>
      <Conversation
        messages={optimisticMessage}
        sendMessage={sendMessage}
        loading={loading}
        session={session}
      />
    </div>
  );
}