import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/Sidebar";
import { NewsCard } from "@/components/NewsCard";
import { ElaborationPanel } from "@/components/ElaborationPanel";
import { DraftModal } from "@/components/DraftModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

export default function Feed() {
  const { user } = useAuth();
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [elaborationOpen, setElaborationOpen] = useState(false);
  const [draftModalOpen, setDraftModalOpen] = useState(false);

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ["/api/articles"],
    enabled: !!user,
  });

  const { data: savedArticles = [] } = useQuery({
    queryKey: ["/api/saved-articles"],
    enabled: !!user,
  });

  const handleElaborate = (article: any) => {
    setSelectedArticle(article);
    setElaborationOpen(true);
  };

  const handleGenerateDraft = () => {
    setElaborationOpen(false);
    setDraftModalOpen(true);
  };

  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }

    switch (e.key.toLowerCase()) {
      case 'e':
        e.preventDefault();
        if (articles.length > 0 && !selectedArticle) {
          handleElaborate(articles[0]);
        }
        break;
      case 'escape':
        setElaborationOpen(false);
        setDraftModalOpen(false);
        setSelectedArticle(null);
        break;
    }
  };

  // Add keyboard event listener
  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [articles, selectedArticle]);

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-muted-foreground">Loading feed...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="bg-background border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground" data-testid="text-feed-title">
                  Your Tech Feed
                </h1>
                <p className="text-muted-foreground">Curated AI & Technology news</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    className="bg-primary text-primary-foreground"
                    data-testid="button-filter-all"
                  >
                    All Topics
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    data-testid="button-filter-ai"
                  >
                    AI/ML
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    data-testid="button-filter-dev"
                  >
                    Dev Tools
                  </Button>
                </div>
              </div>
            </div>
          </header>

          {/* Feed Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto space-y-6">
              {articles.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <div className="w-12 h-12 bg-muted rounded-lg mx-auto mb-4 flex items-center justify-center">
                      <i className="fas fa-newspaper text-muted-foreground text-xl"></i>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No articles available</h3>
                    <p className="text-muted-foreground mb-4">
                      We're fetching the latest tech news for you. Check back in a few minutes.
                    </p>
                    <Button variant="outline" data-testid="button-refresh">
                      <i className="fas fa-refresh mr-2"></i>
                      Refresh
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {articles.map((article: any) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      onElaborate={handleElaborate}
                    />
                  ))}

                  {/* Weekly Roundup Card */}
                  {savedArticles.length > 0 && (
                    <Card className="bg-gradient-to-r from-primary/10 to-chart-1/10 border border-border">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">Weekly AI Roundup Ready</CardTitle>
                            <p className="text-muted-foreground">
                              {savedArticles.length} articles saved this week
                            </p>
                          </div>
                          <div className="text-right">
                            <i className="fas fa-calendar-week text-2xl text-primary mb-2"></i>
                            <p className="text-xs text-muted-foreground">Auto-generated</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex space-x-3">
                          <Button 
                            className="bg-primary text-primary-foreground"
                            data-testid="button-generate-roundup"
                          >
                            Generate Draft
                          </Button>
                          <Button 
                            variant="outline"
                            data-testid="button-review-articles"
                          >
                            Review Articles
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Elaboration Panel */}
        {elaborationOpen && selectedArticle && (
          <ElaborationPanel
            article={selectedArticle}
            onClose={() => setElaborationOpen(false)}
            onGenerateDraft={handleGenerateDraft}
          />
        )}
      </main>

      {/* Draft Modal */}
      {draftModalOpen && selectedArticle && (
        <DraftModal
          article={selectedArticle}
          onClose={() => setDraftModalOpen(false)}
        />
      )}
    </div>
  );
}
