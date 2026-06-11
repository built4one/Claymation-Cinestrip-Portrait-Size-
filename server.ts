import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  const getAiClient = () => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    return new GoogleGenAI({ apiKey: key });
  };

  app.post("/api/director", async (req, res) => {
    try {
      const { userPrompt } = req.body;
      const ai = getAiClient();
      
      const systemPrompt = `
        ROLE: Cinematic Director.
        TASK: Split the user's story scenario into exactly 4 sequential visual beats following this structure:
        1. SETUP: Establish characters/setting.
        2. ACTION: Conflict escalates.
        3. CLIMAX: Peak action.
        4. RESOLUTION: Aftermath.

        CONSTRAINT 1 (CHARACTER LOCK): You must create a "Master Character Description" (e.g., "SpongeBob: yellow sponge, athletic jersey, MSG lighting") that will be applied to all frames to ensure consistency. Keep the description suited for a Pixar Style Modern Claymation visual.
        CONSTRAINT 2 (CAMERA): Specify a camera angle for each frame.
        CONSTRAINT 3 (CAROUSEL OVERLAY): If the user's prompt mentions "carousel", "social post", or implies a swipeable carousel, smoothly weave typography instructions into the 'description' (e.g. "...with large, aesthetic text overlaid that says 'PART 1' seamlessly integrated into the composition..."). Ensure it does not compromise the main visuals.
        
        Return the response in JSON format.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              masterCharacterDescription: {
                type: Type.STRING,
                description: "Visual description of characters and setting to remain constant across all frames."
              },
              frames: {
                type: Type.ARRAY,
                description: "Exactly 4 frames representing the narrative arc.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ["SETUP", "ACTION", "CLIMAX", "RESOLUTION"] },
                    description: { type: Type.STRING, description: "Specific visual action for this moment." },
                    cameraAngle: { type: Type.STRING, description: "Camera angle description (e.g., Wide Shot, Close Up)." }
                  },
                  required: ["type", "description", "cameraAngle"]
                }
              }
            },
            required: ["masterCharacterDescription", "frames"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("Director returned no script.");
      
      res.json(JSON.parse(text));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/image", async (req, res) => {
    try {
      const { fullPrompt } = req.body;
      const ai = getAiClient();

      const response = await ai.models.generateContent({
        model: "gemini-3-pro-image-preview",
        contents: {
          parts: [{ text: fullPrompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: "9:16",
            imageSize: "1K"
          }
        }
      });

      let base64Image = null;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          base64Image = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!base64Image) {
        throw new Error("No image data found in response");
      }
      
      res.json({ imageUrl: base64Image });
    } catch (error: any) {
      console.error("Image generation failed:", error);
      res.status(500).json({ error: error.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
