// app/api/generate-quiz/route.ts

import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// --- Initialize the Google AI client ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: Request) {
  try {
    const { topic } = await request.json();

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    // --- A detailed prompt for the AI to ensure it returns JSON in the correct format ---
    const prompt = `
      Create a multiple-choice quiz with 3 questions about the topic: "${topic}".
      The quiz should be for beginners.
      Provide your response as a valid JSON array of objects. Do not include any text, explanation, or markdown formatting before or after the JSON.
      Each object in the array should represent a question and have the following structure:
      {
        "q": "The question text",
        "options": ["Option 1", "Option 2", "Option 3"],
        "a": The index (0, 1, or 2) of the correct option
      }
    `;

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const responseText = await result.response.text();
    
    // --- Clean and parse the AI's response ---
    const questions = JSON.parse(responseText);

    return NextResponse.json({ questions });

  } catch (error) {
    console.error("Error generating quiz:", error);
    return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 });
  }
}

// We also need to install the Google AI package
// In your terminal, run: npm install @google/generative-ai