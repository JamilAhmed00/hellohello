import OpenAI from "openai";
import type { GeneratedContent } from "@shared/schema";

// Initialize OpenRouter client with Gemini API key
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",

  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function generateLearningContent(
  topic: string,
  difficulty: string,
  cardCount: number,
): Promise<GeneratedContent> {
  try {
    const prompt = `Create educational content for learning "${topic}" at ${difficulty} level.

Generate exactly ${cardCount} flashcards and 5 multiple choice questions.

Respond with JSON in this exact format:
{
  "flashcards": [
    {
      "question": "Clear, educational question about the topic",
      "answer": "Comprehensive answer with explanation"
    }
  ],
  "mcqQuestions": [
    {
      "question": "Multiple choice question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0
    }
  ]
}

Guidelines:
- Flashcards should teach key concepts progressively
- MCQ questions should test understanding, not just memorization
- Include varied question types (definition, application, analysis)
- Ensure content matches the difficulty level
- Make explanations clear and educational
- correctAnswer should be the index (0-3) of the correct option`;

    const response = await openai.chat.completions.create({
      model: "google/gemini-2.5-flash-preview-09-2025",
      messages: [
        {
          role: "system",
          content:
            "You are an expert educational content creator. Create high-quality learning materials that are accurate, engaging, and pedagogically sound.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      // OpenRouter + Gemini still supports JSON structured outputs
      response_format: { type: "json_object" },
    });

    const content = JSON.parse(response.choices[0].message.content!);

    if (!content.flashcards || !content.mcqQuestions) {
      throw new Error("Invalid response structure from model");
    }

    if (content.flashcards.length !== cardCount) {
      throw new Error(
        `Expected ${cardCount} flashcards, got ${content.flashcards.length}`,
      );
    }

    if (content.mcqQuestions.length !== 5) {
      throw new Error(
        `Expected 5 MCQ questions, got ${content.mcqQuestions.length}`,
      );
    }

    return content;
  } catch (error) {
    console.error("Error generating content:", error);
    throw new Error(
      `Failed to generate learning content: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
}

export async function generatePersonalizedFeedback(
  topic: string,
  correctAnswers: number,
  totalQuestions: number,
  wrongQuestions: string[],
): Promise<{
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}> {
  try {
    const scorePercentage = Math.round((correctAnswers / totalQuestions) * 100);

    const prompt = `Provide personalized learning feedback for a student who just completed a quiz on "${topic}".

Performance:
- Score: ${correctAnswers}/${totalQuestions} (${scorePercentage}%)
- Questions answered incorrectly: ${wrongQuestions.join("; ")}

Respond with JSON in this exact format:
{
  "strengths": ["specific positive feedback point 1", "specific positive feedback point 2"],
  "improvements": ["specific area needing work 1", "specific area needing work 2"],
  "recommendations": ["actionable study suggestion 1", "actionable study suggestion 2", "actionable study suggestion 3"]
}

Guidelines:
- Be encouraging and constructive
- Provide specific, actionable feedback
- Focus on learning concepts, not just test performance
- Include 2-3 items for each category
- Make recommendations practical and achievable`;

    const response = await openai.chat.completions.create({
      model: "google/gemini-2.5-flash-preview-09-2025",
      messages: [
        {
          role: "system",
          content:
            "You are a supportive educational mentor providing personalized learning feedback to help students improve.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const feedback = JSON.parse(response.choices[0].message.content!);

    if (
      !feedback.strengths ||
      !feedback.improvements ||
      !feedback.recommendations
    ) {
      throw new Error("Invalid feedback structure from model");
    }

    return feedback;
  } catch (error) {
    console.error("Error generating feedback:", error);
    throw new Error(
      `Failed to generate personalized feedback: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
}
