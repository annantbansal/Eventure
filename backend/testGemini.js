
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

async function testGemini() {
  try {
    console.log("Testing Gemini connection...");

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL,
      contents: "Reply with exactly: Gemini is working"
    });

    console.log("SUCCESS:", response.text);
  } catch (error) {
    console.error("GEMINI TEST FAILED:");
    console.error(error);
  }
}

testGemini();
