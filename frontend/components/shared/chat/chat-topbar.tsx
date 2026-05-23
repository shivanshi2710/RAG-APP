/**
 * Author: Kinjal Chowdhury
 * Date: 15-June-2024
 */
/**
 * Renders the top bar of the chat component.
 * @returns JSX element representing the chat top bar.
 */
"use client"
import React, { useEffect } from "react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import KnowledgeGraph from "../KnowledgeGraph";
import Image from "next/image";

export default function ChatTopbar({chatWindowId, chatTitle,session}: {chatWindowId: string, chatTitle: string, session:any}): JSX.Element {
  const [windowId, setWindowId] = useState(chatWindowId);

  useEffect(() => {
    setWindowId(chatWindowId);
  }, [chatWindowId])
  
  return (
    <div className="w-full h-20 flex p-4 justify-between items-center border-b">
      <div className="flex items-center gap-2 w-full">
        <div className="flex flex-row items-center justify-between w-full border-red-400">
          <span className="font-semibold text-lg">{chatTitle || "New Chat"}</span>
            {/* <PiGraphBold color="black" className="cursor-pointer text-[2rem]" onClick={handleShowGraph}/> */}
            <Dialog>
            <DialogTrigger className="bg-primary text-white flex p-3 items-center rounded-lg" disabled={!session}>Knowledge Graph &nbsp;<Image src="/knowledge-graph.png" height={30} width={30} alt="knowledge graph" className="rounded-full cursor-pointer animate-pulse"/></DialogTrigger>
            <DialogContent className="h-[87vh] w-full max-w-[80%]">
              <DialogHeader>
              <DialogTitle>Knowledge Graph</DialogTitle>
              <DialogDescription>
            This is the graphical representation of data getting used in this chat window.
          </DialogDescription>
              </DialogHeader>
              
              <KnowledgeGraph windowId={windowId}/>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}