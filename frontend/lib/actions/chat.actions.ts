/**
 * Author: Devansh Khare
 * Date: 6-August-2024
 */
"use server";
import AxiosClient from "../AxiosClient";
import { revalidatePath } from "next/cache";
/**
 * Retrieves a chat response by sending a query to the server.
 * @param query - The query string to send to the server.
 * @returns A Promise that resolves to the answer from the server.
 */
export const getChatResponse = async (formData: FormData) => {
  try {
    const response = await AxiosClient.post(
      `/retriever/query`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Accept: "application/json",
        },
      }
    );
    revalidatePath("/");
    return response.data;
  } catch (error) {
    console.error("Error fetching chat response", error);
  }
};

export const getChatWindows = async (email: string) => {
  try {
    const response = await AxiosClient.get(
      `/chats/get-chat-windows?user_email=${email}`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching chat windows", error);
  }
};

export const getChatHistory = async (chatId: string) => {
  try {
    const response = await AxiosClient.get(
      `/chats/get-chats?chat_window=${chatId}`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching chat history", error);
  }
};

export const editChatName = async (id: string, title: string) => {
  try {
    const response = await AxiosClient.put(`/chats/update-window-title`, {
      id,
      title,
    });
    revalidatePath("/");
    return response.data;
  } catch (error) {
    console.error("Error updating chat name", error);
  }
};

export const deleteChatWindow = async (id: string) => {
  try {
    const response = await AxiosClient.delete(
      `/chats/delete-chat-window?id=${id}`
    );
    revalidatePath("/");
    return response.data;
  } catch (error) {
    console.log("Error deleting chat window", error);
  }
};