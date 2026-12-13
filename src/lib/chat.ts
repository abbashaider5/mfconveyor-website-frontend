export const GREETING =
  "Hi, I am Fareen from MF Conveyor. How can I help you today?";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};
