import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sidebar } from "@/components/Sidebar";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: articles = [] } = useQuery({
    queryKey: ["/api/articles"],
    enabled: !!user,
  });

  const { data: drafts = [] } = useQuery({
    queryKey: ["/api/drafts"],
    enabled: !!user,
  });

  const { data: savedArticles = [] } = useQuery({
    queryKey: ["/api/saved-articles"],
    enabled: !!user,
  });

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <div className="p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Welcome back, {user?.firstName || 'there'}!
            </h1>
            <p className="text-muted-foreground">
              Your AI-powered content creation dashboard
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl">{articles.length}</CardTitle>
                <CardDescription>New Articles</CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start p-0"
                  onClick={() => setLocation("/feed")}
                  data-testid="button-view-feed"
                >
                  View Feed →
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl">{savedArticles.length}</CardTitle>
                <CardDescription>Saved Articles</CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start p-0"
                  onClick={() => setLocation("/saved")}
                  data-testid="button-view-saved"
                >
                  View Saved →
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl">{drafts.length}</CardTitle>
                <CardDescription>Draft Posts</CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start p-0"
                  onClick={() => setLocation("/drafts")}
                  data-testid="button-view-drafts"
                >
                  View Drafts →
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl">Ready</CardTitle>
                <CardDescription>Weekly Roundup</CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start p-0"
                  onClick={() => setLocation("/weekly-roundup")}
                  data-testid="button-generate-roundup"
                >
                  Generate →
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {articles.slice(0, 3).map((article: any, index: number) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {article.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(article.publishedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
                {articles.length === 0 && (
                  <p className="text-muted-foreground text-sm">No recent articles</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start"
                  onClick={() => setLocation("/feed")}
                  data-testid="button-browse-feed"
                >
                  <i className="fas fa-newspaper mr-2"></i>
                  Browse Latest Feed
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/drafts")}
                  data-testid="button-create-draft"
                >
                  <i className="fas fa-edit mr-2"></i>
                  Create New Draft
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/weekly-roundup")}
                  data-testid="button-weekly-roundup"
                >
                  <i className="fas fa-calendar-week mr-2"></i>
                  Generate Weekly Roundup
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
