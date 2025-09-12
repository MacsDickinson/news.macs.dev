import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Brain, Cloud, Code, Zap, Globe, Plus, X, ArrowRight, ArrowLeft } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const TOPIC_PRESETS = [
  { id: 'ai', name: 'Artificial Intelligence', icon: Brain, description: 'AI research, LLMs, machine learning' },
  { id: 'ml', name: 'Machine Learning', icon: Brain, description: 'ML models, data science, algorithms' },
  { id: 'cloud', name: 'Cloud Infrastructure', icon: Cloud, description: 'AWS, Azure, GCP, DevOps' },
  { id: 'devtools', name: 'Developer Tools', icon: Code, description: 'IDEs, frameworks, programming languages' },
  { id: 'startups', name: 'Tech Startups', icon: Zap, description: 'Funding, entrepreneurship, innovation' },
  { id: 'security', name: 'Cybersecurity', icon: Globe, description: 'Data privacy, hacking, security tools' },
];

const REGION_OPTIONS = [
  'Global',
  'United States',
  'Europe',
  'Asia Pacific',
  'Latin America',
  'Other'
];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [customKeywords, setCustomKeywords] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>(['Global']);
  const [keywordInput, setKeywordInput] = useState('');

  const { data: sources } = useQuery({
    queryKey: ['/api/sources'],
  });

  const [selectedSources, setSelectedSources] = useState<string[]>([]);

  const savePreferences = useMutation({
    mutationFn: async (preferences: any) => {
      const response = await apiRequest('POST', '/api/preferences', preferences);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/preferences'] });
      toast({ title: "Welcome to AI News Commentator!", description: "Your preferences have been saved." });
      setLocation('/');
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to save preferences", variant: "destructive" });
    },
  });

  const handleTopicToggle = (topicId: string) => {
    setSelectedTopics(prev => 
      prev.includes(topicId) 
        ? prev.filter(t => t !== topicId)
        : [...prev, topicId]
    );
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !customKeywords.includes(keywordInput.trim())) {
      setCustomKeywords([...customKeywords, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setCustomKeywords(customKeywords.filter(k => k !== keyword));
  };

  const handleRegionToggle = (region: string) => {
    if (region === 'Global') {
      setSelectedRegions(['Global']);
    } else {
      setSelectedRegions(prev => {
        const filtered = prev.filter(r => r !== 'Global');
        return filtered.includes(region) 
          ? filtered.filter(r => r !== region)
          : [...filtered, region];
      });
    }
  };

  const handleSourceToggle = (sourceId: string) => {
    setSelectedSources(prev => 
      prev.includes(sourceId) 
        ? prev.filter(s => s !== sourceId)
        : [...prev, sourceId]
    );
  };

  const handleComplete = () => {
    const preferences = {
      topics: selectedTopics,
      keywords: customKeywords,
      regions: selectedRegions,
      excludedSources: sources?.filter((s: any) => !selectedSources.includes(s.id)).map((s: any) => s.id) || [],
    };
    
    savePreferences.mutate(preferences);
  };

  const renderTopicSelection = () => (
    <Card className="w-full max-w-4xl mx-auto" data-testid="onboarding-topics">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">What interests you?</CardTitle>
        <CardDescription>
          Select the topics and areas you'd like to follow. You can always change these later.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOPIC_PRESETS.map((topic) => {
            const Icon = topic.icon;
            const isSelected = selectedTopics.includes(topic.id);
            return (
              <div
                key={topic.id}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  isSelected ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/50'
                }`}
                onClick={() => handleTopicToggle(topic.id)}
                data-testid={`topic-${topic.id}`}
              >
                <div className="flex items-start space-x-3">
                  <Icon className={`w-6 h-6 mt-1 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                  <div className="flex-1">
                    <h3 className="font-semibold">{topic.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{topic.description}</p>
                  </div>
                  {isSelected && <div className="w-4 h-4 bg-primary rounded-full" />}
                </div>
              </div>
            );
          })}
        </div>

        <Separator />

        <div className="space-y-4">
          <div>
            <Label htmlFor="keywords" className="text-base font-semibold">
              Custom Keywords
            </Label>
            <p className="text-sm text-muted-foreground mb-3">
              Add specific companies, technologies, or terms you want to follow
            </p>
            <div className="flex space-x-2">
              <Input
                id="keywords"
                placeholder="e.g., OpenAI, Kubernetes, React..."
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword()}
                data-testid="input-keywords"
              />
              <Button onClick={handleAddKeyword} variant="outline" size="sm" data-testid="button-add-keyword">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {customKeywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customKeywords.map((keyword) => (
                <Badge key={keyword} variant="secondary" className="px-3 py-1" data-testid={`keyword-${keyword}`}>
                  {keyword}
                  <X 
                    className="w-3 h-3 ml-2 cursor-pointer" 
                    onClick={() => handleRemoveKeyword(keyword)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-4">
          <div>
            <Label className="text-base font-semibold">Regional Focus</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Choose regions you're most interested in hearing about
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {REGION_OPTIONS.map((region) => (
              <div
                key={region}
                className="flex items-center space-x-2 cursor-pointer"
                onClick={() => handleRegionToggle(region)}
                data-testid={`region-${region.toLowerCase().replace(' ', '-')}`}
              >
                <Checkbox 
                  checked={selectedRegions.includes(region)}
                  readOnly
                />
                <Label className="cursor-pointer">{region}</Label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderSourceSelection = () => (
    <Card className="w-full max-w-4xl mx-auto" data-testid="onboarding-sources">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Choose Your Sources</CardTitle>
        <CardDescription>
          Select which news sources you'd like to follow. You can add custom RSS feeds later.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {sources?.map((source: any) => (
          <div
            key={source.id}
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
            data-testid={`source-${source.id}`}
          >
            <div className="flex items-center space-x-3">
              <Checkbox 
                checked={selectedSources.includes(source.id)}
                onCheckedChange={() => handleSourceToggle(source.id)}
              />
              <div>
                <h3 className="font-semibold">{source.name}</h3>
                <p className="text-sm text-muted-foreground">{source.url}</p>
              </div>
            </div>
            <Badge variant="outline">RSS</Badge>
          </div>
        ))}
        
        {(!sources || sources.length === 0) && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No sources available. You can add custom RSS feeds after setup.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background p-4" data-testid="onboarding-page">
      <div className="max-w-4xl mx-auto py-8">
        {/* Progress indicator */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              currentStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              1
            </div>
            <div className={`w-16 h-0.5 ${currentStep >= 2 ? 'bg-primary' : 'bg-muted'}`} />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              currentStep >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              2
            </div>
          </div>
        </div>

        {/* Step content */}
        {currentStep === 1 && renderTopicSelection()}
        {currentStep === 2 && renderSourceSelection()}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8 max-w-4xl mx-auto">
          <Button
            variant="outline"
            onClick={() => setCurrentStep(1)}
            disabled={currentStep === 1}
            data-testid="button-previous"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          {currentStep === 1 ? (
            <Button
              onClick={() => setCurrentStep(2)}
              disabled={selectedTopics.length === 0}
              data-testid="button-next"
            >
              Next: Choose Sources
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              disabled={savePreferences.isPending}
              data-testid="button-complete"
            >
              {savePreferences.isPending ? 'Setting up...' : 'Complete Setup'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}