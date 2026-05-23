/**
 * Author: Devansh Khare
 * Date: 16-August-2024
 */
import React from "react";
import { PromptHistory } from "../PromptHistory";
import { getChatWindows } from "@/lib/actions/chat.actions";
import { getServerSession } from "next-auth";

const LeftSectionWrapper = async () => {
  const session = await getServerSession()
  const data = await getChatWindows(session?.user?.email!);
  const chat_windows = data?.chat_windows;
  return (
    <>
      <PromptHistory chatWindows={chat_windows} session={session}/>
    </>
  );
};

export default LeftSectionWrapper;