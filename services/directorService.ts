import { DirectorOutput } from "../types";

export const generateDirectorScript = async (userPrompt: string): Promise<DirectorOutput> => {
  const response = await fetch("/api/director", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userPrompt }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to generate script");
  }
  return data;
};
