import { 
  type Topic, 
  type InsertTopic, 
  type Flashcard, 
  type MCQQuestion, 
  type TestSession, 
  type InsertTestSession,
  topics,
  flashcards,
  mcqQuestions,
  testSessions
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Topics
  createTopic(topic: InsertTopic): Promise<Topic>;
  getTopic(id: string): Promise<Topic | undefined>;
  
  // Flashcards
  createFlashcards(topicId: string, flashcards: Array<{ question: string; answer: string }>): Promise<Flashcard[]>;
  getFlashcardsByTopic(topicId: string): Promise<Flashcard[]>;
  
  // MCQ Questions
  createMCQQuestions(topicId: string, questions: Array<{ question: string; options: string[]; correctAnswer: number }>): Promise<MCQQuestion[]>;
  getMCQQuestionsByTopic(topicId: string): Promise<MCQQuestion[]>;
  
  // Test Sessions
  createTestSession(session: InsertTestSession): Promise<TestSession>;
  getTestSession(id: string): Promise<TestSession | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createTopic(insertTopic: InsertTopic): Promise<Topic> {
    const [topic] = await db
      .insert(topics)
      .values(insertTopic)
      .returning();
    return topic;
  }

  async getTopic(id: string): Promise<Topic | undefined> {
    const [topic] = await db
      .select()
      .from(topics)
      .where(eq(topics.id, id));
    return topic || undefined;
  }

  async createFlashcards(topicId: string, flashcardsData: Array<{ question: string; answer: string }>): Promise<Flashcard[]> {
    const flashcardsToInsert = flashcardsData.map((card, index) => ({
      topicId,
      question: card.question,
      answer: card.answer,
      order: index + 1,
    }));
    
    const insertedFlashcards = await db
      .insert(flashcards)
      .values(flashcardsToInsert)
      .returning();
    
    return insertedFlashcards;
  }

  async getFlashcardsByTopic(topicId: string): Promise<Flashcard[]> {
    const cards = await db
      .select()
      .from(flashcards)
      .where(eq(flashcards.topicId, topicId))
      .orderBy(flashcards.order);
    return cards;
  }

  async createMCQQuestions(topicId: string, questionsData: Array<{ question: string; options: string[]; correctAnswer: number }>): Promise<MCQQuestion[]> {
    const questionsToInsert = questionsData.map((q, index) => ({
      topicId,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      order: index + 1,
    }));
    
    const insertedQuestions = await db
      .insert(mcqQuestions)
      .values(questionsToInsert)
      .returning();
    
    return insertedQuestions;
  }

  async getMCQQuestionsByTopic(topicId: string): Promise<MCQQuestion[]> {
    const questions = await db
      .select()
      .from(mcqQuestions)
      .where(eq(mcqQuestions.topicId, topicId))
      .orderBy(mcqQuestions.order);
    return questions;
  }

  async createTestSession(insertSession: InsertTestSession): Promise<TestSession> {
    const [session] = await db
      .insert(testSessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getTestSession(id: string): Promise<TestSession | undefined> {
    const [session] = await db
      .select()
      .from(testSessions)
      .where(eq(testSessions.id, id));
    return session || undefined;
  }
}

export const storage = new DatabaseStorage();
