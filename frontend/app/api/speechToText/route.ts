/**
 * converts speech to text using OpenAI API
 * @param req - The request object.
 * @returns The response object.
 * @author: Kinjal Chowdhury
 * 2024-12-06
 */


import fs from "fs";
import * as dotenv from "dotenv"; 
import OpenAI from "openai";
import { NextResponse } from "next/server";

dotenv.config({path:".env"});

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req:any) {
  const body = await req.json();
  const base64Audio = body.audio;
  const audio = Buffer.from(base64Audio, "base64");
  const filePath = "tmp/input.wav";
  console.log("key", process.env.OPENAI_API_KEY);
  
  try {
    fs.writeFileSync(filePath, audio);
    const readStream = fs.createReadStream(filePath);
    const data = await openai.audio.transcriptions.create({
      file: readStream,
      model: "whisper-1",
    });
    fs.unlinkSync(filePath);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error processing audio:", error);
    return NextResponse.error();
  }
}