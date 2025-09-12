import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Globe, Settings, Trash2, Eye, EyeOff, Edit, User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { Source } from '@shared/schema';

interface UserSource extends Source {
  isEnabled: boolean;
}

interface AddSourceFormData {
  name: string;
  url: string;
  type: 'rss' | 'api';
  trustScore: number;
}

export default function Sources() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<Source | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const [formData, setFormData] = useState<AddSourceFormData>({
    name: '',
    url: '',
    type: 'rss',
    trustScore: 5,
  });

  // Fetch user sources with preference status
  const { data: userSources = [], isLoading: isLoadingUserSources, refetch: refetchUserSources } = useQuery<UserSource[]>({
    queryKey: ['/api/sources'],
  });

  // Fetch user's owned custom sources
  const { data: ownedSources = [], isLoading: isLoadingOwnedSources, refetch: refetchOwnedSources } = useQuery<Source[]>({
    queryKey: ['/api/my-sources'],
  });

  // Separate system sources from user-owned sources
  const systemSources = userSources.filter(source => source.isSystemSource);
  const userOwnedSources = userSources.filter(source => !source.isSystemSource);

  // Add custom source mutation
  const addSourceMutation = useMutation({
    mutationFn: async (sourceData: AddSourceFormData) => {
      const response = await apiRequest('POST', '/api/sources', sourceData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sources'] });
      queryClient.invalidateQueries({ queryKey: ['/api/my-sources'] });
      toast({ title: 'Success', description: 'Custom source added successfully!' });
      setIsAddDialogOpen(false);
      setFormData({ name: '', url: '', type: 'rss', trustScore: 5 });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to add custom source', variant: 'destructive' });
    },
  });

  // Update user-owned source mutation  
  const updateSourceMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<AddSourceFormData> }) => {
      const response = await apiRequest('PUT', `/api/sources/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sources'] });
      queryClient.invalidateQueries({ queryKey: ['/api/my-sources'] });
      toast({ title: 'Success', description: 'Source updated successfully!' });
      setIsEditDialogOpen(false);
      setEditingSource(null);
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to update source', variant: 'destructive' });
    },
  });

  // Delete user-owned source mutation
  const deleteSourceMutation = useMutation({
    mutationFn: async (sourceId: string) => {
      await apiRequest('DELETE', `/api/sources/${sourceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sources'] });
      queryClient.invalidateQueries({ queryKey: ['/api/my-sources'] });
      toast({ title: 'Success', description: 'Source deleted successfully!' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to delete source', variant: 'destructive' });
    },
  });

  // Set user source preference (enable/disable for user's feed)
  const setSourcePreferenceMutation = useMutation({
    mutationFn: async ({ id, isEnabled }: { id: string; isEnabled: boolean }) => {
      const response = await apiRequest('PATCH', `/api/sources/${id}/preference`, { isEnabled });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sources'] });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to update source preference', variant: 'destructive' });
    },
  });

  const handleAddSource = () => {
    if (!formData.name.trim() || !formData.url.trim()) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }
    addSourceMutation.mutate(formData);
  };

  const handleEditSource = () => {
    if (!editingSource) return;
    updateSourceMutation.mutate({ 
      id: editingSource.id, 
      updates: {
        name: editingSource.name,
        url: editingSource.url,
        type: editingSource.type as 'rss' | 'api',
        trustScore: editingSource.trustScore || 5,
      }
    });
  };

  const openEditDialog = (source: Source) => {
    setEditingSource(source);
    setIsEditDialogOpen(true);
  };

  const handleToggleSourcePreference = (sourceId: string, isEnabled: boolean) => {
    setSourcePreferenceMutation.mutate({ id: sourceId, isEnabled });
  };

  const handleDeleteSource = (sourceId: string) => {
    if (confirm('Are you sure you want to delete this source? This action cannot be undone.')) {
      deleteSourceMutation.mutate(sourceId);
    }
  };

  if (isLoadingUserSources && isLoadingOwnedSources) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading sources...</p>
          </div>
        </div>
      </div>
    );
  }

  const SourceCard = ({ source, isUserOwned = false }: { source: UserSource; isUserOwned?: boolean }) => (
    <Card key={source.id} className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${source.isEnabled ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2" data-testid={`text-source-name-${source.id}`}>
                {source.name}
                {isUserOwned && <User className="h-4 w-4 text-blue-500" />}
              </CardTitle>
              <CardDescription className="text-sm">{source.url}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={source.type === 'rss' ? 'default' : 'secondary'}>
              {source.type.toUpperCase()}
            </Badge>
            <Badge variant={source.isEnabled ? 'default' : 'outline'}>
              {source.isEnabled ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Trust Score:</span>
              <Badge variant="outline">{source.trustScore || 5}/10</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Enable/Disable toggle for all sources */}
            <div className="flex items-center gap-2">
              <Switch
                checked={source.isEnabled}
                onCheckedChange={(checked) => handleToggleSourcePreference(source.id, checked)}
                data-testid={`switch-enable-${source.id}`}
                disabled={setSourcePreferenceMutation.isPending}
              />
              <span className="text-sm text-muted-foreground">
                {source.isEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            
            {/* Edit/Delete buttons only for user-owned sources */}
            {isUserOwned && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditDialog(source)}
                  data-testid={`button-edit-${source.id}`}
                  disabled={updateSourceMutation.isPending}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteSource(source.id)}
                  data-testid={`button-delete-${source.id}`}
                  disabled={deleteSourceMutation.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto p-6 max-w-6xl" data-testid="page-sources">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">News Sources</h1>
          <p className="text-muted-foreground mt-2">
            Manage your RSS feeds and news sources. Enable/disable sources for your feed or add custom sources.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-add-source">
              <Plus className="h-4 w-4" />
              Add Custom Source
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="dialog-add-source">
            <DialogHeader>
              <DialogTitle>Add Custom Source</DialogTitle>
              <DialogDescription>
                Add your own RSS feed or news source. You will be able to edit or delete this source later.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Source Name *</Label>
                <Input
                  id="name"
                  data-testid="input-source-name"
                  placeholder="e.g., My Blog"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="url">RSS Feed URL *</Label>
                <Input
                  id="url"
                  data-testid="input-source-url"
                  type="url"
                  placeholder="https://example.com/feed.xml"
                  value={formData.url}
                  onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="type">Source Type</Label>
                  <Select value={formData.type} onValueChange={(value: 'rss' | 'api') => setFormData(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger data-testid="select-source-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rss">RSS</SelectItem>
                      <SelectItem value="api">API</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="trustScore">Trust Score (1-10)</Label>
                  <Input
                    id="trustScore"
                    data-testid="input-trust-score"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.trustScore}
                    onChange={(e) => setFormData(prev => ({ ...prev, trustScore: parseInt(e.target.value) || 5 }))}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={handleAddSource}
                data-testid="button-save-source"
                disabled={addSourceMutation.isPending}
              >
                {addSourceMutation.isPending ? 'Adding...' : 'Add Source'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-8">
        {/* System Sources Section */}
        {systemSources.length > 0 && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-foreground mb-2">Available Sources</h2>
              <p className="text-muted-foreground">
                Enable or disable these sources for your personal news feed. Changes only affect your account.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
              {systemSources.map((source) => (
                <SourceCard key={source.id} source={source} isUserOwned={false} />
              ))}
            </div>
          </div>
        )}

        {/* Separator if both sections exist */}
        {systemSources.length > 0 && userOwnedSources.length > 0 && (
          <Separator />
        )}

        {/* User Custom Sources Section */}
        {userOwnedSources.length > 0 && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-foreground mb-2">Your Custom Sources</h2>
              <p className="text-muted-foreground">
                Sources you've added. You can edit, delete, or enable/disable these for your feed.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
              {userOwnedSources.map((source) => (
                <SourceCard key={source.id} source={source} isUserOwned={true} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {systemSources.length === 0 && userOwnedSources.length === 0 && (
          <div className="text-center py-12">
            <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No sources available</h3>
            <p className="text-muted-foreground mb-4">
              Start by adding a custom RSS feed to begin curating your news.
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Source
            </Button>
          </div>
        )}
      </div>

      {/* Edit Source Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent data-testid="dialog-edit-source">
          <DialogHeader>
            <DialogTitle>Edit Source</DialogTitle>
            <DialogDescription>
              Update the details of your custom source.
            </DialogDescription>
          </DialogHeader>
          {editingSource && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Source Name *</Label>
                <Input
                  id="edit-name"
                  data-testid="input-edit-source-name"
                  placeholder="e.g., My Blog"
                  value={editingSource.name}
                  onChange={(e) => setEditingSource(prev => prev ? ({ ...prev, name: e.target.value }) : null)}
                />
              </div>
              <div>
                <Label htmlFor="edit-url">RSS Feed URL *</Label>
                <Input
                  id="edit-url"
                  data-testid="input-edit-source-url"
                  type="url"
                  placeholder="https://example.com/feed.xml"
                  value={editingSource.url}
                  onChange={(e) => setEditingSource(prev => prev ? ({ ...prev, url: e.target.value }) : null)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-type">Source Type</Label>
                  <Select 
                    value={editingSource.type} 
                    onValueChange={(value: 'rss' | 'api') => setEditingSource(prev => prev ? ({ ...prev, type: value }) : null)}
                  >
                    <SelectTrigger data-testid="select-edit-source-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rss">RSS</SelectItem>
                      <SelectItem value="api">API</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-trustScore">Trust Score (1-10)</Label>
                  <Input
                    id="edit-trustScore"
                    data-testid="input-edit-trust-score"
                    type="number"
                    min="1"
                    max="10"
                    value={editingSource.trustScore || 5}
                    onChange={(e) => setEditingSource(prev => prev ? ({ ...prev, trustScore: parseInt(e.target.value) || 5 }) : null)}
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              onClick={handleEditSource}
              data-testid="button-update-source"
              disabled={updateSourceMutation.isPending}
            >
              {updateSourceMutation.isPending ? 'Updating...' : 'Update Source'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}