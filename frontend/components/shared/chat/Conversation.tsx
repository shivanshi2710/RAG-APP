/**
 * Author: Kinjal Chowdhury
 * Date: 15-June-2024
 */
/**
 * A component that displays a list of chat messages.
 */
import { Message, PromtData } from "@/app/data";
import { cn } from "@/lib/utils";
import React, { useRef } from "react";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import ChatBottombar from "./chat-bottombar";
import { AnimatePresence, motion } from "framer-motion";
import { Info } from "lucide-react";
import ChatWindowHome from "../ChatWindowHome";
import RenderResponse from "./RenderResponse";

/**
 * Props for the ChatList component.
 */
interface ChatListProps {
  messages?: Message[]; // Array of messages
  loading?: boolean | false; // Indicates if the chat is currently loading
  sendMessage: (newMessage: Message) => void; // Function to send a new message
  session:any
}

export function Conversation({ messages, sendMessage, loading ,session}: ChatListProps) {
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="w-full overflow-y-auto overflow-x-hidden h-full flex flex-col">
      <div
        ref={messagesContainerRef}
        className="w-full overflow-y-auto overflow-x-hidden h-full flex flex-col"
      >
        {(messages || []).length > 0 ? (
          <AnimatePresence>
            {messages?.map((message, index) => (
              <>
                <motion.div
                  key={index}
                  layout
                  initial={{ opacity: 0, scale: 1, y: 50, x: 0 }}
                  animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                  exit={{ opacity: 0, scale: 1, y: 1, x: 0 }}
                  transition={{
                    opacity: { duration: 0.1 },
                    layout: {
                      type: "spring",
                      bounce: 0.3,
                      duration: messages.indexOf(message) * 0.05 + 0.2,
                    },
                  }}
                  style={{
                    originX: 0.5,
                    originY: 0.5,
                  }}
                  className={cn(
                    "flex flex-col gap-2 p-4 whitespace-pre-wrap",
                    message?.type !== "bot" ? "items-end" : "items-start"
                  )}
                >
                  <div className="flex gap-3">
                    {message?.type === "bot" && (
                      <Avatar className="flex justify-center items-center">
                        <AvatarImage
                          src="./bot.png"
                          alt="bot"
                          width={6}
                          height={6}
                        />
                      </Avatar>
                    )}
                    <span className=" bg-accent p-3 rounded-md max-w-2xl break-words">
                     {message?.message}
                     {/* {console.log("Message in Conversation:", message)} */}
                     {/* <RenderResponse messageContent={message?.message} /> */}
                    </span>
                    {message?.type !== "bot" && (
                      <Avatar className="flex justify-center items-center">
                        <AvatarImage
                          src="./user.png"
                          alt="user"
                          width={6}
                          height={6}
                        />
                      </Avatar>
                    )}
                  </div>
                </motion.div>
                {message?.type === "bot" && (
                  <span className="pl-20 text-[0.7rem] flex">
                    <Info className="h-5 w-4 text-blue-600"/>&nbsp;<b>Disclaimer:-</b>These responses were generated using GenAI technologies. Please review the original materials to confirm accuracy.
                  </span>
                )}
              </>
            ))}
            {loading && (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 1, y: 50, x: 0 }}
                animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                exit={{ opacity: 0, scale: 1, y: 1, x: 0 }}
                transition={{
                  opacity: { duration: 0.1 },
                  layout: {
                    type: "spring",
                    bounce: 0.3,
                    duration: 0.05 + 0.2,
                  },
                }}
                style={{
                  originX: 0.5,
                  originY: 0.5,
                }}
                className={cn(
                  "flex flex-col gap-2 p-4 whitespace-pre-wrap",
                  "items-start"
                )}
              >
                <div className="flex gap-3 items-center">
                  {loading && (
                    <>
                      <Avatar className="flex justify-center items-center">
                        <AvatarImage
                          src="./bot.png"
                          alt="bot"
                          width={6}
                          height={6}
                        />
                      </Avatar>
                      <div className="bouncing-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        ) : (
          <div className="h-auto flex items-center justify-center">
            <ChatWindowHome/>
           </div>
        )}
      </div>
      <ChatBottombar sendMessage={sendMessage} loading={loading || false} session={session}/>
    </div>
  );
}