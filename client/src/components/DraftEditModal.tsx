import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RichTextEditor } from "./RichTextEditor";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Draft } from "@shared/schema";

interface DraftEditModalProps {
  draft: Draft | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DraftEditModal({ draft, isOpen, onClose }: DraftEditModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (draft) {
      setTitle(draft.title || "");
      setContent(draft.content || "");
    }
  }, [draft]);

  const updateDraftMutation = useMutation({
    mutationFn: async () => {
      if (!draft) throw new Error("No draft selected");
      
      const response = await apiRequest("PUT", `/api/drafts/${draft.id}`, {
        title: title.trim() || undefined,
        content,
        version: (draft.version || 1) + 1,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drafts"] });
      toast({
        title: "Success",
        description: "Draft updated successfully",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update draft",
        variant: "destructive",
      });
    },
  });

  const publishDraftMutation = useMutation({
    mutationFn: async () => {
      if (!draft) throw new Error("No draft selected");
      
      // Update the draft first with current content
      await apiRequest("PUT", `/api/drafts/${draft.id}`, {
        title: title.trim() || undefined,
        content,
        isPublished: true,
        publishedAt: new Date().toISOString(),
      });
      
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drafts"] });
      toast({
        title: "Success", 
        description: "Draft published successfully",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to publish draft",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateDraftMutation.mutate();
  };

  const handlePublish = () => {
    publishDraftMutation.mutate();
  };

  const handleCopyToClipboard = async () => {
    try {
      // Strip HTML tags for plain text copy
      const plainText = content.replace(/<[^>]*>/g, '');
      await navigator.clipboard.writeText(plainText);
      toast({
        title: "Copied",
        description: "Draft content copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  if (!draft) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col" data-testid="modal-draft-edit">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>Edit Draft</DialogTitle>
              <div className="flex items-center space-x-2 mt-2">
                <Badge variant={draft.platform === 'linkedin' ? 'default' : 'secondary'}>
                  {draft.platform === 'linkedin' ? (
                    <><i className="fab fa-linkedin mr-1"></i> LinkedIn</>
                  ) : (
                    <><i className="fas fa-newspaper mr-1"></i> Substack</>
                  )}
                </Badge>
                <span className="text-sm text-muted-foreground">Version {draft.version}</span>
                {draft.isPublished && (
                  <Badge variant="outline" className="text-chart-2">
                    <i className="fas fa-check mr-1"></i>
                    Published
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 flex flex-col space-y-4 overflow-hidden">
          {/* Title Input */}
          <div>
            <Label htmlFor="draft-title" className="text-sm font-medium">
              Title (optional)
            </Label>
            <Input
              id="draft-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter a title for your draft..."
              className="mt-1"
              data-testid="input-draft-title"
            />
          </div>

          {/* Rich Text Editor */}
          <div className="flex-1 flex flex-col min-h-0">
            <Label className="text-sm font-medium mb-2">Content</Label>
            <div className="flex-1 min-h-0">
              <RichTextEditor
                content={content}
                onChange={setContent}
                placeholder="Start writing your post..."
                className="h-full"
                maxLength={draft.platform === 'linkedin' ? 3000 : 10000}
                minHeight={400}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 flex items-center justify-between pt-4 border-t">
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={handleCopyToClipboard}
              data-testid="button-copy-draft"
            >
              <i className="fas fa-copy mr-2"></i>
              Copy
            </Button>
          </div>
          
          <div className="flex space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={updateDraftMutation.isPending}
              data-testid="button-save-draft"
            >
              {updateDraftMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
            {!draft.isPublished && (
              <Button
                onClick={handlePublish}
                disabled={publishDraftMutation.isPending}
                className="bg-primary"
                data-testid="button-publish-draft"
              >
                {publishDraftMutation.isPending ? "Publishing..." : "Publish"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}