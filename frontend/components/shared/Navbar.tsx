/**
 * Author: Kinjal Chowdhury
 * Date: 20-June-2024
 */
/**
 * Represents the navigation bar component.
 * @returns The JSX element representing the navigation bar.
 */
"use client"
import React from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { signIn, signOut} from "next-auth/react";
import { useSession } from "next-auth/react";
const Navbar = () => {
  const { data: session, status } = useSession();

  const userName = "username";
  // const data = await currentUser();
  return (
    <nav className="bg-black w-full border-b md:border-0">
      <div className="container mx-auto flex justify-between items-center">
        <div className="items-center justify-between py-3 md:py-5 flex">
          {/* <Link href="/" className="flex"> */}
          {/* <img
            src="/deloitte.png"
            alt="Workforce Analyzer"
            className="h-6 md:h-6 cursor-pointer"
          /> */}
          <span className="text-white text-xl md:text-2xl font-bold ml-2">
            TailorTalk
          </span>
          {/* </Link> */}
          {/* <div className="md:hidden">
            <Button variant="outline">Menu</Button>
          </div> */}
        </div>
        {/* <div className="flex-1 justify-self-center pb-3 mt-8 md:block md:pb-0 md:mt-0">
          <ul className="justify-center items-center space-y-8 md:flex md:space-x-6 md:space-y-0">
            <li className=" hover:text-green-500 px-[2rem] text-white">
              <Link href="/">Home</Link>
            </li>
            <li className=" hover:text-green-500 px-[2rem] text-white">
              <Link href="/chat">Chat</Link>
            </li>
            <li className="hover:text-green-500 px-[2rem] text-white">
              <Link href="/load-data">Load Data</Link>
            </li>
            <li className="hover:text-green-500 px-[2rem] text-white">
              <Link href="/knowledge-graph">Knowledge Graph</Link>
            </li>
          </ul>
        </div> */}
        {status!= "loading" && <div className="flex items-center">
          {session ? (
            <div className="hidden md:flex items-center space-x-6">
              <span className="text-white text-lg font-semibold">
                Welcome, {session?.user?.name?.split(" ")[0]}
              </span>
              <Button variant="outline" onClick={()=> signOut({ callbackUrl: "/" })}>Logout</Button>
            </div>
          ) : (
            <div>
              <Button
                variant="outline"
                onClick={async () => {
                  await signIn("github", {
                    callbackUrl: `${window.location.origin}`,
                  });
                }}
              >
                Sign In
              </Button>
            </div>
          )}
        </div>}
      </div>
    </nav>
  );
};

export default Navbar;