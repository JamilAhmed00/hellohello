import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateLearningContent, generatePersonalizedFeedback } from "./services/openai";
import { insertTopicSchema, insertTestSessionSchema, type TestResult } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create learning topic and generate content
  app.post("/api/topics", async (req, res) => {
    try {
      const validatedData = insertTopicSchema.parse(req.body);
      
      // Create topic
      const topic = await storage.createTopic(validatedData);
      
      // Generate AI content
      const content = await generateLearningContent(
        topic.name,
        topic.difficulty,
        topic.cardCount
      );
      
      // Store flashcards and MCQ questions
      await storage.createFlashcards(topic.id, content.flashcards);
      await storage.createMCQQuestions(topic.id, content.mcqQuestions);
      
      res.json({ topic });
    } catch (error) {
      console.error("Error creating topic:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to create topic and generate content" 
      });
    }
  });

  // Get topic details
  app.get("/api/topics/:id", async (req, res) => {
    try {
      const topic = await storage.getTopic(req.params.id);
      if (!topic) {
        return res.status(404).json({ message: "Topic not found" });
      }
      res.json({ topic });
    } catch (error) {
      res.status(500).json({ message: "Failed to get topic" });
    }
  });

  // Get flashcards for a topic
  app.get("/api/topics/:id/flashcards", async (req, res) => {
    try {
      const flashcards = await storage.getFlashcardsByTopic(req.params.id);
      res.json({ flashcards });
    } catch (error) {
      res.status(500).json({ message: "Failed to get flashcards" });
    }
  });

  // Get MCQ questions for a topic
  app.get("/api/topics/:id/questions", async (req, res) => {
    try {
      const questions = await storage.getMCQQuestionsByTopic(req.params.id);
      res.json({ questions });
    } catch (error) {
      res.status(500).json({ message: "Failed to get questions" });
    }
  });

  // Get test session and results
  app.get("/api/test-sessions/:id", async (req, res) => {
    try {
      const session = await storage.getTestSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Test session not found" });
      }

      // Get topic and questions for complete results
      const topic = await storage.getTopic(session.topicId);
      const questions = await storage.getMCQQuestionsByTopic(session.topicId);
      
      if (!topic || !questions.length) {
        return res.status(404).json({ message: "Topic or questions not found" });
      }

      // Rebuild the result from stored session data
      const userAnswers = session.answers as number[];
      const questionResults = questions.map((question, index) => {
        const userAnswer = userAnswers[index] ?? -1;
        const isCorrect = userAnswer === question.correctAnswer;
        
        return {
          question: question.question,
          userAnswer,
          correctAnswer: question.correctAnswer,
          isCorrect,
        };
      });

      // Generate fresh feedback (or you could store it in the session)
      const wrongQuestions = questionResults
        .filter(q => !q.isCorrect)
        .map(q => q.question);
      
      const correctAnswers = questionResults.filter(q => q.isCorrect).length;
      const feedback = await generatePersonalizedFeedback(
        topic.name,
        correctAnswers,
        session.totalQuestions,
        wrongQuestions
      );

      const result = {
        score: session.score,
        totalQuestions: session.totalQuestions,
        correctAnswers,
        timeSpent: session.timeSpent,
        questions: questionResults,
        feedback,
      };

      res.json({ session, result, topic });
    } catch (error) {
      console.error("Error getting test session:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get test session" 
      });
    }
  });

  // Submit test results
  app.post("/api/test-sessions", async (req, res) => {
    try {
      const validatedData = insertTestSessionSchema.parse(req.body);
      
      // Get topic and questions for analysis
      const topic = await storage.getTopic(validatedData.topicId);
      const questions = await storage.getMCQQuestionsByTopic(validatedData.topicId);
      
      if (!topic || !questions.length) {
        return res.status(404).json({ message: "Topic or questions not found" });
      }

      // Calculate results
      const userAnswers = validatedData.answers as number[];
      let correctAnswers = 0;
      const wrongQuestions: string[] = [];
      
      const questionResults = questions.map((question, index) => {
        const userAnswer = userAnswers[index] ?? -1;
        const isCorrect = userAnswer === question.correctAnswer;
        
        if (isCorrect) {
          correctAnswers++;
        } else {
          wrongQuestions.push(question.question);
        }
        
        return {
          question: question.question,
          userAnswer,
          correctAnswer: question.correctAnswer,
          isCorrect,
        };
      });

      // Generate personalized feedback
      const feedback = await generatePersonalizedFeedback(
        topic.name,
        correctAnswers,
        validatedData.totalQuestions,
        wrongQuestions
      );

      // Save test session
      const session = await storage.createTestSession(validatedData);

      const result: TestResult = {
        score: Math.round((correctAnswers / validatedData.totalQuestions) * 100),
        totalQuestions: validatedData.totalQuestions,
        correctAnswers,
        timeSpent: validatedData.timeSpent,
        questions: questionResults,
        feedback,
      };

      res.json({ session, result });
    } catch (error) {
      console.error("Error submitting test:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to submit test results" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
