export const generateSceneImage = async (fullPrompt: string, retries = 3): Promise<string> => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const response = await fetch("/api/image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullPrompt }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      const errorMsg = data.error || "";
      const is429 = response.status === 429 || errorMsg.includes("429") || errorMsg.includes("quota");
      
      if (is429 && attempt < retries) {
        let waitTime = 15000; // default 15s wait
        const match = errorMsg.match(/Please retry in ([\d\.]+)s/);
        if (match && match[1]) {
          waitTime = Math.ceil(parseFloat(match[1])) * 1000 + 2000; // Wait specified time + 2s buffer
        } else if (errorMsg.includes("RESOURCE_EXHAUSTED")) {
          waitTime = 10000; // fallback 10s wait
        }
        
        console.warn(`Rate limited (429). Waiting ${waitTime}ms before attempt ${attempt + 1} of ${retries}...`);
        await new Promise(r => setTimeout(r, waitTime));
        continue;
      }
      
      throw new Error(errorMsg || "Failed to generate image");
    }
    
    return data.imageUrl;
  }
  
  throw new Error("Failed to generate image after multiple attempts");
};

