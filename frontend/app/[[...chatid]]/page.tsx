/*
 * Author: Devansh Khare
 * Date: 8-August-2024
 */

import { ChatLayout } from "@/components/shared/chat/ChatLayout";
import { getChatHistory } from "@/lib/actions/chat.actions";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";

const Page = async ({ params }: { params: { chatid: string } }) => {
  const chatwindowid = (params.chatid && params.chatid[0]) || "";
  const session = await getServerSession();
  let chatHistory = [];
  let windowTitle = "";

  if (chatwindowid) {
    let response = await getChatHistory(chatwindowid);
    if (!response.window_name && !response.chats.length) {
      notFound()
    }
    windowTitle = response.window_name;
    chatHistory = response.chats;
  }

  return (
      <div className="z-10 border rounded-lg w-full text-sm lg:flex h-[82.5vh]">
        <ChatLayout
          chatWindowId={chatwindowid}
          chatHistory={chatHistory}
          windowTitle={windowTitle}
        />
      </div>
  );
};

export default Page;