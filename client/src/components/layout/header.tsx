import { useLocation } from "wouter";
import { GraduationCap } from "lucide-react";

export default function Header() {
  const [location] = useLocation();
  
  const getSectionTitle = () => {
    if (location === "/") return "Getting Started";
    if (location.includes("/flashcards")) return "Learning Phase";
    if (location.includes("/test")) return "Knowledge Test";
    if (location.includes("/results")) return "Results & Feedback";
    return "LearnFlow";
  };

  return (
    <header className="bg-card shadow-sm border-b border-border">
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <GraduationCap className="text-primary-foreground text-sm" size={16} />
            </div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="app-title">
              LearnFlow
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground" data-testid="current-section">
              {getSectionTitle()}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
