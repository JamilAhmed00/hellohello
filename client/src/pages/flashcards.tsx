import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

interface FlashcardsPageProps {
  topicId: string;
}

export default function Flashcards({ topicId }: FlashcardsPageProps) {
  const [, setLocation] = useLocation();
  const [currentCard, setCurrentCard] = useState(0);

  const { data: topicData, isLoading: topicLoading } = useQuery({
    queryKey: ["/api/topics", topicId],
  });

  const { data: flashcardsData, isLoading: flashcardsLoading } = useQuery({
    queryKey: ["/api/topics", topicId, "flashcards"],
  });

  if (topicLoading || flashcardsLoading) {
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

  const topic = (topicData as any)?.topic;
  const flashcards = (flashcardsData as any)?.flashcards || [];
  const totalCards = flashcards.length;
  const progress = totalCards > 0 ? ((currentCard + 1) / totalCards) * 100 : 0;

  const nextCard = () => {
    if (currentCard < totalCards - 1) {
      setCurrentCard(currentCard + 1);
    } else {
      // Move to MCQ test
      setLocation(`/test/${topicId}`);
    }
  };

  const previousCard = () => {
    if (currentCard > 0) {
      setCurrentCard(currentCard - 1);
    }
  };

  if (!topic || totalCards === 0) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Content Not Found</h2>
          <p className="text-muted-foreground">Unable to load flashcards for this topic.</p>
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

  const currentFlashcard = flashcards[currentCard];

  return (
    <main className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-foreground" data-testid="topic-title">
            Flashcards: {topic.name}
          </h2>
          <div className="text-sm text-muted-foreground" data-testid="card-counter">
            Card {currentCard + 1} of {totalCards}
          </div>
        </div>
        <Progress value={progress} className="h-2" data-testid="progress-bar" />
      </div>
      
      <Card className="min-h-[400px] flex items-center justify-center mb-6">
        <CardContent className="p-8 text-center max-w-2xl">
          {currentFlashcard && (
            <>
              <div className="mb-6">
                <Badge className="mb-4" data-testid="flashcard-type">
                  Concept
                </Badge>
                <h3 className="text-2xl font-bold text-foreground mb-4" data-testid="flashcard-question">
                  {currentFlashcard.question}
                </h3>
              </div>
              
              <div className="text-left bg-accent p-6 rounded-lg" data-testid="flashcard-answer">
                <p className="text-accent-foreground leading-relaxed">
                  {currentFlashcard.answer}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
      
      <div className="flex justify-between items-center">
        <Button 
          variant="outline"
          onClick={previousCard}
          disabled={currentCard === 0}
          data-testid="button-previous"
        >
          <ArrowLeft className="mr-2" size={16} />
          Previous
        </Button>
        
        <div className="text-center">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setCurrentCard(0)}
            data-testid="button-review"
          >
            <RotateCcw className="mr-1" size={14} />
            Review Again
          </Button>
        </div>
        
        <Button 
          onClick={nextCard}
          data-testid="button-next"
        >
          {currentCard === totalCards - 1 ? "Start Test" : "Next"}
          <ArrowRight className="ml-2" size={16} />
        </Button>
      </div>
    </main>
  );
}
