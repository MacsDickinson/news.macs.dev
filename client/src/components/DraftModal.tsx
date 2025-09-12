import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface DraftModalProps {
  article: any;
  onClose: () => void;
}

export function DraftModal({ article, onClose }: DraftModalProps) {
  const { toast } = useToast();
  const [platform, setPlatform] = useState<'linkedin' | 'substack'>('linkedin');
  const [template, setTemplate] = useState('conversational');
  const [customInstructions, setCustomInstructions] = useState('');
  const [draftContent, setDraftContent] = useState('');

  const draftMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/articles/${article.id}/draft`, {
        platform,
        template,
        customInstructions,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      setDraftContent(data.content);
      toast({
        title: "Success",
        description: "Draft generated successfully",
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
        description: "Failed to generate draft",
        variant: "destructive",
      });
    },
  });

  const saveDraftMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/drafts`, {
        articleId: article.id,
        platform,
        content: draftContent,
        template,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Draft saved successfully",
      });
      onClose();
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
        description: "Failed to save draft",
        variant: "destructive",
      });
    },
  });

  const handleGenerateDraft = () => {
    if (!draftMutation.isPending) {
      draftMutation.mutate();
    }
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(draftContent);
      toast({
        title: "Copied",
        description: "Draft copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error", 
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const getCharacterCount = () => {
    return draftContent.length;
  };

  const getCharacterLimit = () => {
    return platform === 'linkedin' ? 3000 : 10000; // LinkedIn has a 3000 character limit for posts
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 z-50" data-testid="draft-modal">
      <div className="bg-card rounded-lg border border-border w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-card-foreground">
                {platform === 'linkedin' ? 'LinkedIn' : 'Substack'} Draft
              </h2>
              <p className="text-muted-foreground">AI-generated post with your perspective</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <i className={`fab fa-${platform} text-primary`}></i>
                <span data-testid="text-character-count">
                  {getCharacterCount()}/{getCharacterLimit()} characters
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground"
                data-testid="button-close-draft"
              >
                <i className="fas fa-times"></i>
              </Button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Draft Editor */}
          <div className="flex-1 p-6">
            <div className="h-full flex flex-col">
              {/* Draft Content */}
              <div className="flex-1 mb-4">
                <div className="bg-muted rounded-lg p-4 h-full">
                  {draftContent ? (
                    <Textarea
                      className="w-full h-full bg-transparent border-none resize-none text-foreground placeholder-muted-foreground focus:outline-none"
                      value={draftContent}
                      onChange={(e) => setDraftContent(e.target.value)}
                      placeholder="Your draft will appear here..."
                      data-testid="textarea-draft-content"
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-muted-foreground mb-4">
                          {draftMutation.isPending ? "Generating your draft..." : "Click Generate Draft to create content"}
                        </p>
                        {!draftMutation.isPending && (
                          <Button onClick={handleGenerateDraft} data-testid="button-generate-draft">
                            Generate Draft
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Draft Actions */}
              {draftContent && (
                <div className="flex items-center justify-between">
                  <div className="flex space-x-2">
                    <Button 
                      variant={template === 'professional' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTemplate('professional')}
                      data-testid="button-template-professional"
                    >
                      Professional
                    </Button>
                    <Button 
                      variant={template === 'conversational' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTemplate('conversational')}
                      data-testid="button-template-conversational"
                    >
                      Conversational
                    </Button>
                    <Button 
                      variant={template === 'analytical' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTemplate('analytical')}
                      data-testid="button-template-analytical"
                    >
                      Analytical
                    </Button>
                  </div>
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={handleGenerateDraft}
                      disabled={draftMutation.isPending}
                      data-testid="button-regenerate"
                    >
                      {draftMutation.isPending ? "Generating..." : "Regenerate"}
                    </Button>
                    <Button
                      onClick={handleCopyToClipboard}
                      data-testid="button-copy-clipboard"
                    >
                      <i className="fas fa-copy mr-2"></i>
                      Copy to Clipboard
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Draft Options */}
          <div className="w-80 border-l border-border p-6">
            <h3 className="font-medium text-card-foreground mb-4">Publishing Options</h3>
            
            <div className="space-y-4">
              {/* Platform Selection */}
              <div>
                <Label className="text-sm font-medium text-foreground mb-2">Platform</Label>
                <RadioGroup value={platform} onValueChange={(value) => setPlatform(value as any)}>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="linkedin" id="linkedin" />
                    <Label htmlFor="linkedin" className="flex items-center space-x-2 cursor-pointer">
                      <i className="fab fa-linkedin text-chart-1"></i>
                      <span className="text-sm">LinkedIn Post</span>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="substack" id="substack" />
                    <Label htmlFor="substack" className="flex items-center space-x-2 cursor-pointer">
                      <i className="fas fa-newspaper text-chart-3"></i>
                      <span className="text-sm">Substack Article</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Template Selection */}
              <div>
                <Label className="text-sm font-medium text-foreground mb-2">Template</Label>
                <Select value={template} onValueChange={setTemplate}>
                  <SelectTrigger data-testid="select-template">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="conversational">Conversational Analysis</SelectItem>
                    <SelectItem value="professional">Industry Insight</SelectItem>
                    <SelectItem value="analytical">Tech Commentary</SelectItem>
                    <SelectItem value="startup">Startup Perspective</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Custom Instructions */}
              <div>
                <Label className="text-sm font-medium text-foreground mb-2">Custom Instructions</Label>
                <Textarea
                  placeholder="Add specific tone or focus..."
                  rows={3}
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  data-testid="textarea-custom-instructions"
                />
              </div>

              {/* Save Draft */}
              <div className="pt-4 border-t border-border">
                <Button
                  className="w-full bg-secondary text-secondary-foreground"
                  onClick={() => saveDraftMutation.mutate()}
                  disabled={!draftContent || saveDraftMutation.isPending}
                  data-testid="button-save-draft"
                >
                  {saveDraftMutation.isPending ? "Saving..." : "Save Draft"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
