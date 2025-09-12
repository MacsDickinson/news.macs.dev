import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Roundup } from "@shared/schema";

interface RoundupWithStats extends Roundup {
  articleCount: number;
}

export function WeeklyRoundup() {
  const [selectedPeriod, setSelectedPeriod] = useState<"daily" | "weekly" | "monthly">("weekly");
  const { toast } = useToast();

  // Fetch user's roundup history
  const { data: roundups, isLoading } = useQuery<RoundupWithStats[]>({
    queryKey: ['/api/roundups'],
    select: (data: Roundup[]) => 
      data.map(roundup => ({
        ...roundup,
        articleCount: roundup.articleIds?.length || 0
      }))
  });

  // Generate new roundup mutation
  const generateRoundup = useMutation({
    mutationFn: async (period: string) => {
      const response = await fetch('/api/roundup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period })
      });
      if (!response.ok) {
        throw new Error('Failed to generate roundup');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Roundup Generated! 🎉",
        description: `Your ${selectedPeriod} roundup has been created successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/roundups'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: error?.message || "Failed to generate roundup. Please try again.",
      });
    }
  });

  const handleGenerateRoundup = () => {
    generateRoundup.mutate(selectedPeriod);
  };

  const formatDate = (dateString: string | Date | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPeriodColor = (period: string) => {
    switch (period) {
      case 'daily': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'weekly': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'monthly': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-32 w-full" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8" data-testid="page-weekly-roundup">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Weekly Roundup</h1>
          <p className="text-muted-foreground">
            Generate AI-powered newsletters from your saved articles and manage your roundup history.
          </p>
        </div>

        {/* Generate New Roundup */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <i className="fas fa-sparkles text-primary"></i>
              Generate New Roundup
            </CardTitle>
            <CardDescription>
              Create an AI-generated digest from your saved articles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Select value={selectedPeriod} onValueChange={(value: any) => setSelectedPeriod(value)}>
                  <SelectTrigger data-testid="select-period">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Roundup</SelectItem>
                    <SelectItem value="monthly">Monthly Summary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleGenerateRoundup}
                disabled={generateRoundup.isPending}
                data-testid="button-generate-roundup"
              >
                {generateRoundup.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Generating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-magic mr-2"></i>
                    Generate Roundup
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Separator />

        {/* Roundup History */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Your Roundup History</h2>
            <Badge variant="secondary">{roundups?.length || 0} roundups</Badge>
          </div>

          {!roundups || roundups.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <i className="fas fa-newspaper text-6xl text-muted-foreground/30 mb-4"></i>
                <h3 className="text-xl font-semibold text-muted-foreground mb-2">No roundups yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Generate your first roundup from your saved articles to get started!
                </p>
                <Button onClick={handleGenerateRoundup} data-testid="button-generate-first-roundup">
                  <i className="fas fa-plus mr-2"></i>
                  Create Your First Roundup
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {roundups.map((roundup) => (
                <Card key={roundup.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <CardTitle className="text-lg leading-tight">{roundup.title}</CardTitle>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>
                            <i className="fas fa-calendar-alt mr-1"></i>
                            {formatDate(roundup.createdAt)}
                          </span>
                          <span>
                            <i className="fas fa-newspaper mr-1"></i>
                            {roundup.articleCount} articles
                          </span>
                          <span>
                            <i className="fas fa-clock mr-1"></i>
                            {formatDate(roundup.startDate)} - {formatDate(roundup.endDate)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getPeriodColor(roundup.period)}>
                          {roundup.period}
                        </Badge>
                        {roundup.isPublished && (
                          <Badge variant="secondary">
                            <i className="fas fa-check-circle mr-1"></i>
                            Published
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <p className="text-muted-foreground line-clamp-3">
                          {roundup.content.substring(0, 300)}
                          {roundup.content.length > 300 && '...'}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" data-testid={`button-view-roundup-${roundup.id}`}>
                            <i className="fas fa-eye mr-1"></i>
                            View Full Content
                          </Button>
                          <Button variant="outline" size="sm" data-testid={`button-copy-roundup-${roundup.id}`}>
                            <i className="fas fa-copy mr-1"></i>
                            Copy Content
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" data-testid={`button-export-linkedin-${roundup.id}`}>
                            <i className="fab fa-linkedin mr-1"></i>
                            LinkedIn
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-export-substack-${roundup.id}`}>
                            <i className="fas fa-pen-nib mr-1"></i>
                            Substack
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}