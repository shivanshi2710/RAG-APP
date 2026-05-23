/**
 * Author: Kinjal Chowdhury
 * Date: 16-June-2024
 */
/**
 * Custom hook for recording voice and converting it to text.
 * @returns An object containing the recording state, functions to start and stop recording, and the converted text.
 */
"use client";
import { createMediaStream, blobToBase64 } from "@/lib/helperFunctions";
import { useState, useRef, useEffect } from "react";
export const useRecordVoice = () => {
  const [text, setText] = useState(""); // The converted text
  const [mediaRecorder, setMediaRecorder] = useState(null); // The MediaRecorder instance
  const [recording, setRecording] = useState(false); // The recording state
  const isRecording = useRef(false); // A ref to track the recording state
  const chunks = useRef([]); // A ref to store the recorded audio chunks

  /**
   * Starts the recording process.
   */
  const startRecording = () => {
    if (mediaRecorder) {
      isRecording.current = true;
      (mediaRecorder as MediaRecorder).start(); // Cast mediaRecorder to MediaRecorder
      setRecording(true);
    }
  };

  /**
   * Stops the recording process.
   */
  const stopRecording = () => {
    if (mediaRecorder) {
      isRecording.current = false;
      (mediaRecorder as MediaRecorder).stop(); // Cast mediaRecorder to MediaRecorder
      setRecording(false);
    }
  };

  /**
   * Converts the recorded audio to base64 and sends it to the server for speech-to-text conversion.
   * @param base64data - The base64 encoded audio data.
   */
  const getText = async (base64data: any) => {    
    try {
      const response = await fetch("/api/speechToText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          audio: base64data,
        }),
      }).then((res) => res.json());
      const { text } = response;
      setText(text);
    } catch (error) {
      console.log(error);
    }
  };

  /**
   * Initializes the MediaRecorder instance with the provided media stream.
   * @param stream - The media stream to record.
   */
  const initialMediaRecorder = (stream: any) => {
    const mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.onstart = () => {
      createMediaStream(stream, isRecording, setRecording); // Add missing arguments
      chunks.current = [];
    };

    mediaRecorder.ondataavailable = (ev: any) => {
      chunks.current.push(ev.data);
    };

    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(chunks.current, { type: "audio/wav" });
      blobToBase64(audioBlob, getText);
    };

    setMediaRecorder(mediaRecorder);
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then(initialMediaRecorder);
    }
  }, []);

  return { recording, startRecording, stopRecording, text };
};