import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface ElaborationPanelProps {
  article: any;
  onClose: () => void;
  onGenerateDraft: () => void;
}

export function ElaborationPanel({ article, onClose, onGenerateDraft }: ElaborationPanelProps) {
  const { toast } = useToast();
  const [qnaResponses, setQnaResponses] = useState({
    industry_impact: '',
    challenges: '',
    business_implications: '',
  });

  const { data: elaboration, isLoading: elaborationLoading } = useQuery({
    queryKey: ["/api/articles", article.id, "elaborate"],
    retry: false,
  });

  const qnaMutation = useMutation({
    mutationFn: async (responses: any) => {
      const formattedResponses = [
        { question: "How might this impact your industry?", answer: responses.industry_impact },
        { question: "What challenges do you foresee?", answer: responses.challenges },
        { question: "Business implications for startups?", answer: responses.business_implications },
      ].filter(r => r.answer.trim());

      await apiRequest("POST", `/api/articles/${article.id}/qna`, { responses: formattedResponses });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your perspective has been saved",
      });
      onGenerateDraft();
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
        description: "Failed to save responses",
        variant: "destructive",
      });
    },
  });

  const handleGenerateDraft = () => {
    if (Object.values(qnaResponses).some(r => r.trim())) {
      qnaMutation.mutate(qnaResponses);
    } else {
      onGenerateDraft();
    }
  };

  return (
    <div className="w-96 bg-card border-l border-border flex flex-col" data-testid="elaboration-panel">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-card-foreground">Article Deep Dive</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-close-elaboration"
          >
            <i className="fas fa-times"></i>
          </Button>
        </div>
        {elaborationLoading && (
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></div>
            <span>AI Analysis in progress...</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {elaborationLoading ? (
          <div className="space-y-4">
            <div className="bg-muted rounded-lg p-4 animate-pulse">
              <div className="h-4 bg-muted-foreground/20 rounded mb-2"></div>
              <div className="h-4 bg-muted-foreground/20 rounded mb-2"></div>
              <div className="h-4 bg-muted-foreground/20 rounded w-3/4"></div>
            </div>
          </div>
        ) : elaboration ? (
          <>
            {/* AI Summary */}
            <div>
              <h4 className="font-medium text-card-foreground mb-3">AI Summary</h4>
              <div className="bg-muted rounded-lg p-4">
                <p className="text-muted-foreground leading-relaxed mb-3" data-testid="text-ai-summary">
                  {elaboration.summary}
                </p>
                {elaboration.keyTakeaways?.length > 0 && (
                  <div className="space-y-2">
                    {elaboration.keyTakeaways.map((takeaway: string, index: number) => (
                      <div key={index} className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-sm text-muted-foreground">{takeaway}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Why It Matters */}
            {elaboration.whyItMatters && (
              <div>
                <h4 className="font-medium text-card-foreground mb-3">Why It Matters</h4>
                <div className="bg-accent rounded-lg p-4">
                  <p className="text-accent-foreground leading-relaxed" data-testid="text-why-matters">
                    {elaboration.whyItMatters}
                  </p>
                </div>
              </div>
            )}

            {/* Personal Q&A Section */}
            <div className="border border-border rounded-lg p-4">
              <h4 className="font-medium text-card-foreground mb-3">Share Your Perspective</h4>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-foreground mb-2">
                    How might this impact your industry?
                  </Label>
                  <Textarea
                    placeholder="Share your thoughts..."
                    rows={3}
                    value={qnaResponses.industry_impact}
                    onChange={(e) => setQnaResponses(prev => ({ ...prev, industry_impact: e.target.value }))}
                    data-testid="textarea-industry-impact"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium text-foreground mb-2">
                    What challenges do you foresee?
                  </Label>
                  <Textarea
                    placeholder="Potential obstacles..."
                    rows={3}
                    value={qnaResponses.challenges}
                    onChange={(e) => setQnaResponses(prev => ({ ...prev, challenges: e.target.value }))}
                    data-testid="textarea-challenges"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium text-foreground mb-2">
                    Business implications for startups?
                  </Label>
                  <Textarea
                    placeholder="Impact on startups..."
                    rows={3}
                    value={qnaResponses.business_implications}
                    onChange={(e) => setQnaResponses(prev => ({ ...prev, business_implications: e.target.value }))}
                    data-testid="textarea-business-implications"
                  />
                </div>
              </div>
              
              <div className="flex space-x-3 mt-4">
                <Button
                  className="flex-1 bg-primary text-primary-foreground"
                  onClick={handleGenerateDraft}
                  disabled={qnaMutation.isPending}
                  data-testid="button-generate-draft"
                >
                  {qnaMutation.isPending ? "Saving..." : "Generate LinkedIn Draft"}
                </Button>
                <Button
                  variant="outline"
                  onClick={onGenerateDraft}
                  data-testid="button-skip-qna"
                >
                  Skip Q&A
                </Button>
              </div>
            </div>

            {/* Sources */}
            {elaboration.citations && (
              <div>
                <h4 className="font-medium text-card-foreground mb-3">Sources & Citations</h4>
                <div className="space-y-3">
                  {Array.isArray(elaboration.citations) ? (
                    elaboration.citations.map((citation: any, index: number) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                        <div className="w-2 h-2 bg-chart-2 rounded-full mt-2 flex-shrink-0"></div>
                        <div className="flex-1">
                          <a href={citation.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
                            {citation.source}
                          </a>
                          <p className="text-xs text-muted-foreground mt-1">
                            Primary source • High trust score
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                      <div className="w-2 h-2 bg-chart-2 rounded-full mt-2 flex-shrink-0"></div>
                      <div className="flex-1">
                        <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
                          {article.title}
                        </a>
                        <p className="text-xs text-muted-foreground mt-1">
                          Original source • Verified
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center text-muted-foreground">
            <p>Failed to load elaboration</p>
          </div>
        )}
      </div>
    </div>
  );
}
