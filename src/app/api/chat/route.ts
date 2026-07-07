import { NextResponse } from "next/server";

// --- Gemini API request shape ---
interface GeminiPart {
  text: string;
}

interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}

interface GeminiPayload {
  contents: GeminiContent[];
  systemInstruction?: {
    parts: GeminiPart[];
  };
}
// ---------------------------------

export async function POST(request: Request) {
  try {
    const { messages, systemInstruction } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request: 'messages' array is required." },
        { status: 400 }
      );
    }

const apiKey = process.env.GEMINI_API_KEY;   if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    // Format messages for the Gemini API
    const contents = messages.map((msg: { role: string; content: string }) => {
      // Map 'assistant' role to Gemini's expected 'model' role
      const role = msg.role === "assistant" ? "model" : "user";
      return {
        role: role,
        parts: [{ text: msg.content }],
      };
    });

    // Construct the payload
    const payload: GeminiPayload = {
      contents: contents,
    };

    if (systemInstruction) {
      payload.systemInstruction = {
        parts: [{ text: systemInstruction }],
      };
    }

    // Helper: call Gemini API with a single 503-retry
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const fetchOptions: RequestInit = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    };

    let response = await fetch(geminiUrl, fetchOptions);

    // Retry once on 503 (service unavailable) after a 1-second delay
    if (response.status === 503) {
      console.warn("Gemini API returned 503 — retrying in 1 second...");
      await new Promise((resolve) => setTimeout(resolve, 1000));
      response = await fetch(geminiUrl, fetchOptions);
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error response:", errorText);
      return NextResponse.json(
        { error: `Gemini API returned error: ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      console.error("Unexpected Gemini API response structure:", data);
      return NextResponse.json(
        { error: "Could not retrieve text response from Gemini API." },
        { status: 500 }
      );
    }

    return NextResponse.json({ response: responseText });
  } catch (error: any) {
    console.error("Error in chat API route:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
