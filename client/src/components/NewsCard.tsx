import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface NewsCardProps {
  article: any;
  onElaborate?: (article: any) => void;
  showSavedIndicator?: boolean;
}

export function NewsCard({ article, onElaborate, showSavedIndicator = false }: NewsCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [userActions, setUserActions] = useState(article.userActions || []);

  const hasAction = (action: string) => 
    userActions.some((a: any) => a.action === action);

  const actionMutation = useMutation({
    mutationFn: async (action: string) => {
      await apiRequest("POST", `/api/articles/${article.id}/actions`, { action });
    },
    onSuccess: (_, action) => {
      setUserActions((prev: any[]) => [...prev, { action, createdAt: new Date() }]);
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-articles"] });
      
      toast({
        title: "Success",
        description: `Article ${action}`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      toast({
        title: "Error",
        description: "Failed to update article",
        variant: "destructive",
      });
    },
  });

  const elaborateMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/articles/${article.id}/elaborate`);
    },
    onSuccess: () => {
      setUserActions((prev: any[]) => [...prev, { action: "elaborated", createdAt: new Date() }]);
      if (onElaborate) {
        onElaborate(article);
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized", 
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      toast({
        title: "Error",
        description: "Failed to elaborate article",
        variant: "destructive",
      });
    },
  });

  const getTopicColor = (topic: string) => {
    switch (topic) {
      case 'AI/ML':
        return 'bg-primary/10 text-primary';
      case 'Cloud':
        return 'bg-chart-1/10 text-chart-1';  
      case 'Dev Tools':
        return 'bg-chart-3/10 text-chart-3';
      case 'Startups':
        return 'bg-chart-4/10 text-chart-4';
      case 'Security':
        return 'bg-destructive/10 text-destructive';
      default:
        return 'bg-muted/10 text-muted-foreground';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  return (
    <Card className="bg-card border border-border hover:shadow-md transition-shadow" data-testid={`article-${article.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Badge className={`text-xs font-medium ${getTopicColor(article.topic)}`}>
              {article.topic || 'Technology'}
            </Badge>
            <span>•</span>
            <span data-testid={`text-source-${article.id}`}>
              {article.source?.name || 'Unknown Source'}
            </span>
            <span>•</span>
            <time data-testid={`text-time-${article.id}`}>
              {formatTimeAgo(article.publishedAt)}
            </time>
          </div>
          <div className="flex items-center space-x-2">
            {(hasAction('saved') || showSavedIndicator) && (
              <i className="fas fa-bookmark text-primary text-sm" title="Saved for roundup"></i>
            )}
            <div className="w-2 h-2 bg-chart-2 rounded-full" title="High trust score"></div>
          </div>
        </div>
        
        <h2 className="text-lg font-semibold text-card-foreground mb-2 hover:text-primary cursor-pointer" data-testid={`text-title-${article.id}`}>
          <a href={article.url} target="_blank" rel="noopener noreferrer">
            {article.title}
          </a>
        </h2>
        
        <p className="text-muted-foreground mb-4 leading-relaxed" data-testid={`text-summary-${article.id}`}>
          {article.summary}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex space-x-3">
            {hasAction('elaborated') ? (
              <Button 
                variant="secondary"
                size="sm"
                className="text-sm font-medium"
                onClick={() => onElaborate && onElaborate(article)}
                data-testid={`button-elaborated-${article.id}`}
              >
                <i className="fas fa-check text-xs mr-2"></i>
                Elaborated
              </Button>
            ) : (
              <Button
                size="sm"
                className="bg-primary text-primary-foreground text-sm font-medium"
                onClick={() => elaborateMutation.mutate()}
                disabled={elaborateMutation.isPending}
                data-testid={`button-elaborate-${article.id}`}
              >
                <i className="fas fa-expand-alt text-xs mr-2"></i>
                {elaborateMutation.isPending ? "Loading..." : "Elaborate (E)"}
              </Button>
            )}

            {hasAction('saved') ? (
              <Button
                variant="default"
                size="sm"
                className="bg-primary text-primary-foreground text-sm"
                data-testid={`button-saved-${article.id}`}
              >
                <i className="fas fa-bookmark text-xs mr-2"></i>
                Saved
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="text-sm"
                onClick={() => actionMutation.mutate('saved')}
                disabled={actionMutation.isPending}
                data-testid={`button-save-${article.id}`}
              >
                <i className="fas fa-bookmark text-xs mr-2"></i>
                Save (S)
              </Button>
            )}

            {!hasAction('dismissed') && (
              <Button
                variant="outline"
                size="sm" 
                className="text-sm hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => actionMutation.mutate('dismissed')}
                disabled={actionMutation.isPending}
                data-testid={`button-dismiss-${article.id}`}
              >
                <i className="fas fa-times text-xs mr-2"></i>
                Dismiss
              </Button>
            )}
          </div>
          <a 
            href={article.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary text-sm"
            data-testid={`link-external-${article.id}`}
          >
            <i className="fas fa-external-link-alt"></i>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
