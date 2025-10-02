import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, Plus, RotateCcw } from "lucide-react";
import type { TestResult } from "@shared/schema";

interface ResultsPageProps {
  sessionId: string;
}

export default function Results({ sessionId }: ResultsPageProps) {
  const [, setLocation] = useLocation();

  const { data: sessionData, isLoading } = useQuery({
    queryKey: ["/api/test-sessions", sessionId],
  });

  if (isLoading) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded mb-4"></div>
          <div className="h-4 bg-muted rounded mb-6"></div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </main>
    );
  }

  const result: TestResult = (sessionData as any)?.result || {
    score: 85,
    totalQuestions: 5,
    correctAnswers: 4,
    timeSpent: 135, // 2:15
    questions: [
      { question: "Chlorophyll function", userAnswer: 0, correctAnswer: 0, isCorrect: true },
      { question: "Light-dependent reactions", userAnswer: 1, correctAnswer: 1, isCorrect: true },
      { question: "Products of photosynthesis", userAnswer: 2, correctAnswer: 1, isCorrect: false },
      { question: "Calvin cycle", userAnswer: 0, correctAnswer: 0, isCorrect: true },
      { question: "Environmental factors", userAnswer: 3, correctAnswer: 3, isCorrect: true },
    ],
    feedback: {
      strengths: [
        "Excellent understanding of chlorophyll's role in photosynthesis",
        "Strong grasp of light-dependent and light-independent reactions",
        "Good knowledge of environmental factors affecting photosynthesis"
      ],
      improvements: [
        "Review the products vs. reactants of photosynthesis",
        "Practice distinguishing between inputs and outputs of the process"
      ],
      recommendations: [
        "Study the chemical equation: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂",
        "Practice with more questions on photosynthesis products",
        "Consider reviewing cellular respiration to understand the relationship"
      ]
    }
  };

  const topicName = (sessionData as any)?.topic?.name || "Your Topic";

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-success/10 rounded-full mb-4">
          <CheckCircle className="text-3xl text-success" size={32} />
        </div>
        <h2 className="text-3xl font-bold text-foreground mb-2" data-testid="completion-title">
          Great Job!
        </h2>
        <p className="text-lg text-muted-foreground" data-testid="completion-subtitle">
          You've completed the {topicName} learning session
        </p>
      </div>
      
      {/* Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-success mb-2" data-testid="overall-score">
              {result.score}%
            </div>
            <div className="text-sm text-muted-foreground">Overall Score</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-2" data-testid="correct-answers">
              {result.correctAnswers}/{result.totalQuestions}
            </div>
            <div className="text-sm text-muted-foreground">Correct Answers</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-warning mb-2" data-testid="time-taken">
              {formatTime(result.timeSpent)}
            </div>
            <div className="text-sm text-muted-foreground">Time Taken</div>
          </CardContent>
        </Card>
      </div>
      
      {/* Detailed Results */}
      <Card className="mb-8">
        <CardContent className="p-8">
          <h3 className="text-xl font-semibold text-foreground mb-6" data-testid="breakdown-title">
            Question Breakdown
          </h3>
          
          <div className="space-y-4" data-testid="question-results">
            {result.questions.map((questionResult, index) => (
              <div 
                key={index}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  questionResult.isCorrect 
                    ? 'bg-success/5 border-success/20' 
                    : 'bg-destructive/5 border-destructive/20'
                }`}
                data-testid={`question-result-${index}`}
              >
                <div className="flex items-center space-x-3">
                  {questionResult.isCorrect ? (
                    <CheckCircle className="text-success" size={20} />
                  ) : (
                    <XCircle className="text-destructive" size={20} />
                  )}
                  <span className="font-medium text-foreground">
                    Question {index + 1}: {questionResult.question}
                  </span>
                </div>
                <div className={`text-sm font-medium ${
                  questionResult.isCorrect ? 'text-success' : 'text-destructive'
                }`}>
                  {questionResult.isCorrect ? 'Correct' : 'Incorrect'}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Feedback Section */}
      <Card className="mb-8">
        <CardContent className="p-8">
          <h3 className="text-xl font-semibold text-foreground mb-6" data-testid="feedback-title">
            Personalized Feedback
          </h3>
          
          <div className="space-y-6">
            <div className="border-l-4 border-success pl-4">
              <h4 className="font-semibold text-success mb-2">Strengths</h4>
              <ul className="text-muted-foreground space-y-1" data-testid="strengths-list">
                {result.feedback.strengths.map((strength, index) => (
                  <li key={index}>• {strength}</li>
                ))}
              </ul>
            </div>
            
            <div className="border-l-4 border-warning pl-4">
              <h4 className="font-semibold text-warning mb-2">Areas for Improvement</h4>
              <ul className="text-muted-foreground space-y-1" data-testid="improvements-list">
                {result.feedback.improvements.map((improvement, index) => (
                  <li key={index}>• {improvement}</li>
                ))}
              </ul>
            </div>
            
            <div className="border-l-4 border-primary pl-4">
              <h4 className="font-semibold text-primary mb-2">Recommendations</h4>
              <ul className="text-muted-foreground space-y-1" data-testid="recommendations-list">
                {result.feedback.recommendations.map((recommendation, index) => (
                  <li key={index}>• {recommendation}</li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button 
          variant="outline"
          onClick={() => setLocation("/")}
          data-testid="button-study-again"
        >
          <RotateCcw className="mr-2" size={16} />
          Study Again
        </Button>
        
        <Button 
          onClick={() => setLocation("/")}
          data-testid="button-new-topic"
        >
          <Plus className="mr-2" size={16} />
          Learn New Topic
        </Button>
      </div>
    </main>
  );
}
