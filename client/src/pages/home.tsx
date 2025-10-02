import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Rocket } from "lucide-react";

const topicSchema = z.object({
  name: z.string().min(1, "Please enter a topic to learn"),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  cardCount: z.number().min(5).max(10),
});

type TopicForm = z.infer<typeof topicSchema>;

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<TopicForm>({
    resolver: zodResolver(topicSchema),
    defaultValues: {
      name: "",
      difficulty: "Beginner",
      cardCount: 7,
    },
  });

  const createTopicMutation = useMutation({
    mutationFn: async (data: TopicForm) => {
      const response = await apiRequest("POST", "/api/topics", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Content Generated!",
        description: `Created ${data.topic.cardCount} flashcards for ${data.topic.name}`,
      });
      setLocation(`/flashcards/${data.topic.id}`);
    },
    onError: (error: any) => {
      const isQuotaError = error.message?.includes('quota') || error.message?.includes('429');
      toast({
        title: isQuotaError ? "OpenAI API Quota Exceeded" : "Error",
        description: isQuotaError 
          ? "Your OpenAI API key needs credits. Visit platform.openai.com/settings/organization/billing to add credits ($5 is enough for testing)."
          : error.message || "Failed to generate learning content",
        variant: "destructive",
        duration: 10000,
      });
    },
  });

  const onSubmit = (data: TopicForm) => {
    createTopicMutation.mutate(data);
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="page-title">
          What would you like to learn today?
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="page-description">
          Enter any topic you want to master. Our AI will create personalized flashcards and test your knowledge.
        </p>
      </div>
      
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Learning Topic</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Photosynthesis, JavaScript Functions, World War II..."
                        className="text-lg py-3"
                        data-testid="input-topic"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Difficulty Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-difficulty">
                            <SelectValue placeholder="Select difficulty" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Beginner">Beginner</SelectItem>
                          <SelectItem value="Intermediate">Intermediate</SelectItem>
                          <SelectItem value="Advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="cardCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Cards</FormLabel>
                      <Select 
                        onValueChange={(value) => field.onChange(parseInt(value))} 
                        defaultValue={field.value.toString()}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-card-count">
                            <SelectValue placeholder="Select card count" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="5">5 cards</SelectItem>
                          <SelectItem value="7">7 cards</SelectItem>
                          <SelectItem value="10">10 cards</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full py-3 text-lg"
                disabled={createTopicMutation.isPending}
                data-testid="button-start-learning"
              >
                <Rocket className="mr-2" size={20} />
                {createTopicMutation.isPending ? "Generating Content..." : "Start Learning"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
