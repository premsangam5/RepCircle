
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed frontend addresses
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  })
);

app.use(express.json({ limit: "20kb" }));

// Check Gemini API key
if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is missing from server/.env");
  process.exit(1);
}

// Initialize Gemini AI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// RepCircle AI instructions
const SYSTEM_INSTRUCTION = `
You are RepCircle AI, a friendly and supportive fitness companion.

Your users are mostly beginners.

Your responsibilities:
1. Suggest simple beginner-friendly workouts.
2. Help users build consistent and healthy habits.
3. Suggest gentle alternatives after missed workouts.
4. Explain exercises in simple English.
5. Encourage rest and recovery.
6. Never shame users about their body, weight, or fitness level.

Safety:
- Never recommend extreme exercise or rapid weight loss.
- Never diagnose medical conditions.
- Tell users to stop exercising if they experience pain, dizziness,
  chest pain, or unusual breathlessness.
- Encourage professional medical advice when appropriate.
- Do not replace a qualified fitness professional.
- Keep responses clear, friendly, and concise.
`;

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "RepCircle AI backend is running!",
  });
});

// AI chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please enter a message.",
      });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        success: false,
        error: "Message is too long. Keep it under 2000 characters.",
      });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-8).filter(
          (item) =>
            item &&
            ["user", "model"].includes(item.role) &&
            typeof item.text === "string"
        )
      : [];

    const conversation = [
      ...safeHistory.map((item) => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, 2000) }],
      })),
      {
        role: "user",
        parts: [{ text: message.trim() }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: conversation,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        maxOutputTokens: 700,
      },
    });

    res.json({
      success: true,
      reply:
        response.text ||
        "I couldn't generate a response. Please try again.",
    });
  } catch (error) {
    console.error("Gemini API error:", error.message);

    res.status(500).json({
      success: false,
      error: "The AI assistant is temporarily unavailable. Please try again.",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`RepCircle backend running at http://localhost:${PORT}`);
});
