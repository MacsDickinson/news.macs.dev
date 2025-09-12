import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-brain text-primary-foreground text-xl"></i>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">AI News Commentator</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Curated tech news with AI-powered insights. Generate LinkedIn and Substack posts 
            with your personal perspective in minutes.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'} 
            size="lg"
            className="text-lg px-8 py-3"
            data-testid="button-login"
          >
            Get Started
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                <i className="fas fa-newspaper text-primary"></i>
              </div>
              <CardTitle>Curated Feed</CardTitle>
              <CardDescription>
                Get relevant tech and AI news from trusted sources, filtered by your interests
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                <i className="fas fa-expand-alt text-primary"></i>
              </div>
              <CardTitle>AI Elaboration</CardTitle>
              <CardDescription>
                One-click deep dives with AI-powered summaries, insights, and citations
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                <i className="fas fa-edit text-primary"></i>
              </div>
              <CardTitle>Content Creation</CardTitle>
              <CardDescription>
                Generate LinkedIn posts and Substack articles with your personal perspective
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">Ready to transform your content workflow?</h2>
          <p className="text-muted-foreground mb-8">
            Join tech professionals who are already creating better content faster.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'} 
            variant="outline"
            data-testid="button-login-secondary"
          >
            Sign In to Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
