import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/Sidebar";
import { NewsCard } from "@/components/NewsCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

export default function SavedArticles() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: savedArticles = [], isLoading } = useQuery({
    queryKey: ["/api/saved-articles"],
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-muted-foreground">Loading saved articles...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-background border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-saved-title">
                Saved Articles
              </h1>
              <p className="text-muted-foreground">
                {savedArticles.length} articles saved for roundup
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                onClick={() => setLocation("/weekly-roundup")}
                data-testid="button-generate-roundup"
              >
                <i className="fas fa-calendar-week mr-2"></i>
                Generate Roundup
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {savedArticles.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="w-12 h-12 bg-muted rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <i className="fas fa-bookmark text-muted-foreground text-xl"></i>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No saved articles yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Save articles from your feed to collect them for weekly roundups and future reference.
                  </p>
                  <Button variant="outline" data-testid="button-browse-feed">
                    <i className="fas fa-newspaper mr-2"></i>
                    Browse Feed
                  </Button>
                </CardContent>
              </Card>
            ) : (
              savedArticles.map((article: any) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  showSavedIndicator
                />
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
