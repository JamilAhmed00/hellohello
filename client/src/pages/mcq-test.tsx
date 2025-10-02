import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import Timer from "../components/ui/timer";
import { useTimer } from "../hooks/use-timer";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";

interface MCQTestPageProps {
  topicId: string;
}

export default function MCQTest({ topicId }: MCQTestPageProps) {
  const [, setLocation] = useLocation();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const { toast } = useToast();

  // 3 minutes timer
  const { timeLeft, isRunning, startTimer, stopTimer } = useTimer(180);

  const { data: topicData } = useQuery({
    queryKey: ["/api/topics", topicId],
  });

  const { data: questionsData, isLoading } = useQuery({
    queryKey: ["/api/topics", topicId, "questions"],
  });

  const submitTestMutation = useMutation({
    mutationFn: async (testData: any) => {
      const response = await apiRequest("POST", "/api/test-sessions", testData);
      return response.json();
    },
    onSuccess: (data) => {
      setLocation(`/results/${data.session.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit test",
        variant: "destructive",
      });
    },
  });

  // Start timer when component mounts
  useEffect(() => {
    if ((questionsData as any)?.questions && !isRunning) {
      startTimer();
    }
  }, [questionsData, isRunning, startTimer]);

  // Auto-submit when timer ends
  useEffect(() => {
    if (timeLeft === 0) {
      handleSubmitTest();
    }
  }, [timeLeft]);

  const questions = (questionsData as any)?.questions || [];
  const totalQuestions = questions.length;
  const progress = totalQuestions > 0 ? ((currentQuestion + 1) / totalQuestions) * 100 : 0;

  const handleAnswerChange = (value: string) => {
    setSelectedAnswer(value);
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = parseInt(value);
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(answers[currentQuestion + 1]?.toString() || "");
    } else {
      handleSubmitTest();
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(answers[currentQuestion - 1]?.toString() || "");
    }
  };

  const handleSubmitTest = () => {
    stopTimer();
    const timeSpent = 180 - timeLeft; // Time spent in seconds
    
    submitTestMutation.mutate({
      topicId,
      answers,
      score: 0, // Will be calculated on backend
      totalQuestions,
      timeSpent,
    });
  };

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

  if (totalQuestions === 0) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">No Questions Available</h2>
          <p className="text-muted-foreground">Unable to load test questions for this topic.</p>
          <Button 
            onClick={() => setLocation("/")} 
            className="mt-4"
            data-testid="button-go-home"
          >
            Go Home
          </Button>
        </div>
      </main>
    );
  }

  const currentQuestionData = questions[currentQuestion];

  return (
    <main className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-foreground" data-testid="test-title">
            Knowledge Test: {(topicData as any)?.topic?.name}
          </h2>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground" data-testid="question-counter">
              Question {currentQuestion + 1} of {totalQuestions}
            </div>
            <div className="flex items-center space-x-2 text-warning" data-testid="timer">
              <Clock size={16} />
              <Timer timeLeft={timeLeft} isWarning={timeLeft <= 30} />
            </div>
          </div>
        </div>
        <Progress value={progress} className="h-2" data-testid="progress-bar" />
      </div>
      
      <Card className="mb-6">
        <CardContent className="p-8">
          {currentQuestionData && (
            <>
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-foreground mb-4" data-testid="question-text">
                  {currentQuestionData.question}
                </h3>
              </div>
              
              <RadioGroup 
                value={selectedAnswer} 
                onValueChange={handleAnswerChange}
                className="space-y-4"
                data-testid="answer-options"
              >
                {(currentQuestionData.options as string[]).map((option, index) => (
                  <div 
                    key={index}
                    className="flex items-start space-x-4 p-4 border border-border rounded-lg hover:bg-accent cursor-pointer transition-colors duration-200"
                  >
                    <RadioGroupItem 
                      value={index.toString()} 
                      id={`option-${index}`}
                      className="mt-1"
                      data-testid={`option-${index}`}
                    />
                    <Label 
                      htmlFor={`option-${index}`} 
                      className="flex-1 font-medium text-foreground cursor-pointer"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </>
          )}
        </CardContent>
      </Card>
      
      <div className="flex justify-between items-center">
        <Button 
          variant="outline"
          onClick={previousQuestion}
          disabled={currentQuestion === 0}
          data-testid="button-previous"
        >
          <ArrowLeft className="mr-2" size={16} />
          Previous
        </Button>
        
        <div className="text-center">
          <div className="text-sm text-muted-foreground" data-testid="auto-submit-notice">
            Auto-submit in <span className="font-semibold text-warning">{timeLeft}s</span>
          </div>
        </div>
        
        <Button 
          onClick={nextQuestion}
          disabled={submitTestMutation.isPending}
          data-testid="button-next"
        >
          {currentQuestion === totalQuestions - 1 ? "Submit Test" : "Next Question"}
          <ArrowRight className="ml-2" size={16} />
        </Button>
      </div>
    </main>
  );
}
