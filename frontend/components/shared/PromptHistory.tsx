/**
 * Author: Kinjal Chowdhury
 * Date: 15-June-2024
 */
/**
 * Renders a component to display the prompt history.
 *
 * @param {Object[]} links - An array of objects representing the links in the prompt history.
 * @param {Function} onClick - Optional callback function to handle click events.
 * @returns {JSX.Element} The rendered component.
 */
"use client";

import {
  Copy,
  Ellipsis,
  FilePenLine,
  MessageCirclePlus,
  MessageSquareShare,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { useState } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { deleteChatWindow, editChatName } from "@/lib/actions/chat.actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
interface PromptHistoryProps {
  chatWindows: {
    id: string;
    window_name: string;
  }[];
  session: any;
}

export function PromptHistory({ chatWindows, session }: PromptHistoryProps) {
  const pathname = usePathname();
  const selectedChatWindowId = pathname.split("/")[1];
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [chatName, setChatName] = useState("");
  const [editChatWindowId, setEditChatWindowId] = useState("");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [currentChatName, setCurrentChatName] = useState("");
  const [isCoppied, setIsCoppied] = useState(false);

  const router = useRouter();

  const handleConfirmDelete = async () => {
    await deleteChatWindow(editChatWindowId);
    router.push("/");
    closeDelete(false);
  };

  const handleEditSubmit = async () => {
    await editChatName(editChatWindowId, chatName.trim());
    closeEdit(false);
  };

  const closeDelete = (open: boolean | ((prevState: boolean) => boolean)) => {
    if (!open) {
      setIsDeleteDialogOpen(open);
      setTimeout(() => {
        document.body.style.pointerEvents = "auto";
      }, 1000);
    }
  };

  const closeShare = (open: boolean | ((prevState: boolean) => boolean)) => {
    if (!open) {
      setIsShareDialogOpen(open);
      setTimeout(() => {
        document.body.style.pointerEvents = "auto";
      }, 1000);
    }
  };

  const closeEdit = (open: boolean | ((prevState: boolean) => boolean)) => {
    if (!open) {
      setIsEditDialogOpen(open);
      setTimeout(() => {
        document.body.style.pointerEvents = "auto";
      }, 1000);
    }
  };
  return session ? (
    <div className="relative group flex flex-col h-full gap-4 p-2 data-[collapsed=true]:p-2 overflow-auto">
      {
        <div className="flex justify-between p-2 items-center">
          <div className="flex gap-2 items-center text-lg pl-4">
            <p className="font-medium ">Conversations</p>
            <span className="text-zinc-300">({chatWindows?.length})</span>
          </div>
          <div>
            <Link
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
              href={`/`}
            >
              <MessageCirclePlus size={20} />
            </Link>
          </div>
        </div>
      }
      <nav className="grid gap-1 pl-2">
        {chatWindows?.length > 0 &&
          chatWindows.map((chatWindow, index) => {
            if (typeof chatWindow.window_name !== "string") return null;
            return (
              <>
                <DropdownMenu key={index}>
                  <Link
                    href={`/${chatWindow.id}`}
                    key={chatWindow.id}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(-1)}
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "lg" }),
                      "shrink justify-between gap-4 w-full p-0",
                      selectedChatWindowId === chatWindow.id
                        ? "bg-slate-400"
                        : ""
                    )}
                  >
                    <div className="flex max-w-[15rem]">
                      <span
                        title={chatWindow.window_name}
                        className="text-ellipsis overflow-hidden pl-2"
                      >
                        {chatWindow.window_name}
                      </span>
                    </div>
                    <DropdownMenuTrigger className="focus-visible:outline-0">
                      <div className="flex items-center justify-center w-10 h-10">
                        {index === hoveredIndex && <Ellipsis />}
                      </div>
                    </DropdownMenuTrigger>
                  </Link>
                  <DropdownMenuContent>
                    <DropdownMenuItem
                      onClick={() => {
                        setIsEditDialogOpen(true);
                        setChatName(chatWindow.window_name);
                        setCurrentChatName(chatWindow.window_name);
                        setEditChatWindowId(chatWindow.id);
                      }}
                    >
                      <FilePenLine className="mr-2 h-4 w-4" />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setIsShareDialogOpen(true);
                        setEditChatWindowId(chatWindow.id);
                      }}
                    >
                      <MessageSquareShare className="mr-2 h-4 w-4" />
                      Share
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setIsDeleteDialogOpen(true);
                        setEditChatWindowId(chatWindow.id);
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Edit Dialog */}
              </>
            );
          })}
      </nav>
      <Dialog open={isEditDialogOpen} onOpenChange={closeEdit}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Are you sure you want to edit the window name?
            </DialogTitle>
            <DialogDescription>
              This action will rename the chat window.
            </DialogDescription>
          </DialogHeader>
          <div className="grid flex-1 gap-2">
            <Label htmlFor="chat-name" className="pb-3">
              (This field is required and should be less than 50 characters.)
            </Label>
            <Input
              id="chat-name"
              value={chatName}
              onChange={(e) => setChatName(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="submit"
              onClick={handleEditSubmit}
              disabled={
                chatName === "" ||
                chatName?.length > 50 ||
                chatName.trim() === currentChatName ||
                chatName.trim() === ""
              }
            >
              Confirm
            </Button>
            <Button onClick={() => closeEdit(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}

      <Dialog open={isDeleteDialogOpen} onOpenChange={closeDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. Are you sure you want to permanently
              delete this chat window from our servers?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="submit" onClick={handleConfirmDelete}>
              Confirm
            </Button>
            <Button onClick={() => closeDelete(false)} variant="secondary">
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={closeShare}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share link</DialogTitle>
            <DialogDescription>
              Anyone who has this link will be able to view this.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="link" className="sr-only">
                Link
              </Label>
              {typeof window !== "undefined" && (
                <Input
                  id="link"
                  value={`${window.location.origin}/${editChatWindowId}`}
                  readOnly
                />
              )}
            </div>
            <Button
              type="submit"
              size="sm"
              className="px-3"
              onClick={() => {
                navigator.clipboard.writeText(
                  `${window.location.origin}/${editChatWindowId}`
                );
                setIsCoppied(true),
                  setTimeout(() => {
                    setIsCoppied(false);
                  }, 1000);
              }}
              disabled={isCoppied}
            >
              <span className="sr-only">Copy</span>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <DialogFooter className="sm:justify-start">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                Close
              </Button>
            </DialogClose>
            {isCoppied && <span className="text-green-500 pt-2">Copied</span>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  ) : (
    <div className=" h-full p-2">sign in to view Conversations</div>
  );
}