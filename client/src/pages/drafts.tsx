import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/Sidebar";
import { DraftEditModal } from "@/components/DraftEditModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Draft } from "@shared/schema";

export default function Drafts() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDraft, setSelectedDraft] = useState<Draft | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const { data: drafts = [], isLoading } = useQuery<Draft[]>({
    queryKey: ["/api/drafts"],
    enabled: !!user,
  });

  const deleteDraftMutation = useMutation({
    mutationFn: async (draftId: string) => {
      await apiRequest("DELETE", `/api/drafts/${draftId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drafts"] });
      toast({
        title: "Success",
        description: "Draft deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete draft",
        variant: "destructive",
      });
    },
  });

  const handleEditDraft = (draft: Draft) => {
    setSelectedDraft(draft);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedDraft(null);
  };

  const handleCopyDraft = async (draft: Draft) => {
    try {
      // Strip HTML tags for plain text copy
      const plainText = draft.content.replace(/<[^>]*>/g, '');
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

  const handleDeleteDraft = (draft: Draft) => {
    if (window.confirm("Are you sure you want to delete this draft? This action cannot be undone.")) {
      deleteDraftMutation.mutate(draft.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-muted-foreground">Loading drafts...</div>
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
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-drafts-title">
                Your Drafts
              </h1>
              <p className="text-muted-foreground">
                {drafts.length} draft posts ready for editing and publishing
              </p>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {drafts.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="w-12 h-12 bg-muted rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <i className="fas fa-edit text-muted-foreground text-xl"></i>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No drafts yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first draft by elaborating on articles in your feed.
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={() => setLocation("/feed")}
                    data-testid="button-browse-feed"
                  >
                    <i className="fas fa-newspaper mr-2"></i>
                    Browse Feed
                  </Button>
                </CardContent>
              </Card>
            ) : (
              drafts.map((draft: Draft) => (
                <Card key={draft.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <Badge variant={draft.platform === 'linkedin' ? 'default' : 'secondary'}>
                            {draft.platform === 'linkedin' ? (
                              <><i className="fab fa-linkedin mr-1"></i> LinkedIn</>
                            ) : (
                              <><i className="fas fa-newspaper mr-1"></i> Substack</>
                            )}
                          </Badge>
                          {draft.isPublished && (
                            <Badge variant="outline" className="text-chart-2">
                              <i className="fas fa-check mr-1"></i>
                              Published
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg">
                          {draft.title || "Untitled Draft"}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Created {new Date(draft.createdAt).toLocaleDateString()} • 
                          Version {draft.version}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleEditDraft(draft)}
                          data-testid={`button-edit-${draft.id}`}
                        >
                          <i className="fas fa-edit mr-1"></i>
                          Edit
                        </Button>
                        {!draft.isPublished && (
                          <Button 
                            size="sm" 
                            onClick={() => handleEditDraft(draft)}
                            data-testid={`button-publish-${draft.id}`}
                          >
                            <i className="fas fa-paper-plane mr-1"></i>
                            Publish
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted rounded-lg p-4">
                      <p className="text-sm text-foreground line-clamp-3">
                        {draft.content.substring(0, 200)}...
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-xs text-muted-foreground">
                        {draft.content.length} characters
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleCopyDraft(draft)}
                          data-testid={`button-copy-${draft.id}`}
                        >
                          <i className="fas fa-copy mr-1"></i>
                          Copy
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteDraft(draft)}
                          disabled={deleteDraftMutation.isPending}
                          data-testid={`button-delete-${draft.id}`}
                        >
                          <i className="fas fa-trash mr-1"></i>
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Draft Edit Modal */}
      <DraftEditModal
        draft={selectedDraft}
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
      />
    </div>
  );
}
