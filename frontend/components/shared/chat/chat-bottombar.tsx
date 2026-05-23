/**
 * Author: Kinjal Chowdhury
 * Date: 18-June-2024
 */
/**
 * Props for the ChatBottombar component.
 */
"use client";
import { Mic, SendHorizontal, Paperclip } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Message } from "@/app/data";
import { Textarea } from "@/components/ui/textarea";
import { useRecordVoice } from "@/hooks/useRecordVoice";
import { Input } from "@/components/ui/input";
interface ChatBottombarProps {
  /**
   * Function to send a new message.
   * @param newMessage - The new message to be sent.
   */
  sendMessage: (newMessage: Message) => void;
  loading: boolean;
  session:any;
}

/**
 * A component representing the bottom bar of a chat interface.
 * Allows users to input and send messages.
 */
export default function ChatBottombar({ sendMessage,loading,session }: ChatBottombarProps) {
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const inputFileRef = useRef<HTMLInputElement>(null);
  const [previewFiles, setPreviewFiles] = useState<any[]>([]);
   const filesFormats = [
    ".doc",
    ".docx",
    "application/pdf",
    "text/plain",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".csv", // File extension for CSV
    "text/csv", // MIME type for CSV
    //".xlsx", // File extension for XLSX
    //"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" // MIME type for XLSX
  ];

  /**
   * Event handler for file input change.
   * Handles file validation and preview generation.
   * @param event - The change event from the file input.
   */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    let fileName="";
    if (event.target.files) {
      const fileUrls = Array.from(event.target.files)
        .map((file) => {
          // Check if the file format is allowed
          if (!filesFormats.includes(file.type)) {
            console.log("You can only upload pdf, csv, txt and doc files.");
            return null;
          }
          fileName =fileName+ file.name+" , ";
          return file;
        })
        .filter(Boolean);
      setPreviewFiles(fileUrls);
      setMessage(`${fileName} read the attached`);
      inputRef.current?.focus();
    }
  };
  const handleRemove = (indexToRemove:number) => {
    let fileName = "";
    setPreviewFiles(previewFiles.filter((_, index) => index !== indexToRemove));
    if (inputFileRef.current) {
      const dataTransfer = new DataTransfer();
      previewFiles.forEach((file, index) => {
        if (index !== indexToRemove) {
          dataTransfer.items.add(file);
          fileName = fileName + file.name + " , ";
        }
      });
      inputFileRef.current.files = dataTransfer.files;
      dataTransfer.files.length>0? setMessage(`${fileName} read the attached`):setMessage("");
    }
  };
  const handleButtonClick = () => {
    inputFileRef.current?.click();
  };


  // const { startRecording, stopRecording, text } = useRecordVoice();
  // useEffect(() => {
  //   setMessage(text);
  //   if (text?.length && inputRef.current) {
  //     inputRef.current.focus();
  //   }
  // }, [text]);

  /**
   * Event handler for input change.
   * Updates the message state with the new input value.
   * @param event - The input change event.
   */
  const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(event.target.value);
  };

  /**
   * Event handler for sending a message.
   * Sends the message if it is not empty.
   * Clears the input field and focuses on it.
   */
  const handleSend = () => {
    if (message.trim()) {
      const newMessage: Message = {
        type: "human",
        message: message.trim(),
        files: previewFiles,
      };
      sendMessage(newMessage);
      setMessage("");
      setPreviewFiles([]);
      if(inputFileRef.current){
        inputFileRef.current.value="";
      }
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  /**
   * Event handler for key press.
   * Handles sending the message on Enter key press.
   * Handles adding a new line on Shift + Enter key press.
   * @param event - The key press event.
   */
  const handleKeyPress = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }

    if (event.key === "Enter" && event.shiftKey) {
      event.preventDefault();
      setMessage((prev) => prev + "\n");
    }
  };

  return (
    <div className="p-2 flex justify-between w-full items-center gap-2">
      {/* <div className="flex">
        <Link
          href="#"
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon" }),
            "h-9 w-9",
            `${isRecording?"ring-4 ring-yellow-300":"bg-white"} dark:bg-muted dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-white focus:border-white`
          )}
          onMouseDown={() => {
            startRecording();
            setRecording(true);
          }}
          onMouseUp={() => {
            stopRecording();
            setRecording(false);
          }}
          onTouchStart={() => {
            startRecording();
            setRecording(true);
          }}
          onTouchEnd={() => {
            stopRecording();
            setRecording(false);
          }}
        >
          <Mic size={20} className="text-muted-foreground" />
        </Link>
      </div> */}
      <div className="flex">
        <Input
          id="file-input"
          // multiple
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx,.txt,.csv,.xlsx"
          onChange={handleFileChange}
          ref={inputFileRef}
        />
        <Button variant="ghost" onClick={handleButtonClick} disabled={loading || !session}>
          <Paperclip size={20} className="text-muted-foreground" />
        </Button>
      </div>
      <AnimatePresence initial={false}>
        <motion.div
          key="input"
          className="w-full relative"
          layout
          initial={{ opacity: 0, scale: 1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1 }}
          transition={{
            opacity: { duration: 0.05 },
            layout: {
              type: "spring",
              bounce: 0.15,
            },
          }}
        >
          <div className="flex gap-2 text-sm text-muted-foreground pb-2 flex-wrap">
            {previewFiles.map((file, index) => (
              <div key={index} className="flex items-center gap-1 border p-1">
                <span>{file.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="text-red-500"
                >
                   &times;
                </button>
              </div>
            ))}
          </div>
          <Textarea
            autoComplete="off"
            value={message}
            ref={inputRef}
            onKeyDown={handleKeyPress}
            onChange={handleInputChange}
            name="message"
            placeholder={loading?"Crafting your response. Your patience is appreciated...": session?
              "Write your query here...":"please sign in "
            }
            className=" w-full border flex items-center h-9 resize-none overflow-auto"
            disabled={loading || !session}
          ></Textarea>
        </motion.div>

        <Link
          href="#"
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon" }),
            "h-9 w-9",
            "dark:bg-muted dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-white shrink-0"
          )}
          onClick={handleSend}
        >
          <SendHorizontal size={20} className="text-muted-foreground" />
        </Link>
      </AnimatePresence>
    </div>
  );
}