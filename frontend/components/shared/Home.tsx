/**
 * Author: Kinjal Chowdhury
 * Date: 16-June-2024
 */
/**
 * Renders the Home component.
 * This component displays the home page of the AI Sensing ChatBot.
 */
"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function Home() {
  return (
    <div className="w-full mx-32 bg-transparent">
      <div className="flex justify-center pb-4">
        <h2 className="scroll-m-20 pb-2 pt-8 text-3xl font-semibold tracking-tight first:mt-0 ">
          Welcome to AI Sensing ChatBot!
        </h2>
      </div>
      <div className="flex justify-evenly p-16">
        <div className="bg-white rounded-lg shadow">
          <Card className="w-[380px] h-[370px]">
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
              <CardDescription>
                Add resources to the chatbot
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[192px]">
              If you&apos;re new to this chatbot, we encourage you to enhance our
              resources to learn more about how to effectively utilize AI
              sensing capabilities. Whether you&apos;re looking in document, pdf, text
              or seeking insights from the community from any website, we&apos;ve got you
              covered.
            </CardContent>
            <CardFooter>
              <Link href="/load-data">
                <Button color="secondary" style={{ marginTop: "10px" }}>
                  Add Resources
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
        <div className="bg-white rounded-lg shadow">
          <Card className="w-[380px] h-[370px]">
            <CardHeader>
              <CardTitle>Dive Into Chat</CardTitle>
              <CardDescription>
                Engage with our AI-driven chatbot
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[192px]">
              If you&apos;ve already added your resources and are ready to dive
              deeper, head straight to the chat section. Engage with our
              AI-driven chatbot to ask queries, seek advice, or share your
              experiences.
            </CardContent>
            <CardFooter>
              <Link href="/chat">
                <Button className="w-full">Go To Chat Section</Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}