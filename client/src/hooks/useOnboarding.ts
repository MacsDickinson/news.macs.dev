import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./useAuth";

export function useOnboarding() {
  const { user, isAuthenticated } = useAuth();
  
  const { data: preferences, isLoading } = useQuery({
    queryKey: ['/api/preferences'],
    enabled: isAuthenticated && !!user,
  });

  const needsOnboarding = isAuthenticated && !isLoading && (!preferences || (
    !preferences.topics?.length && 
    !preferences.keywords?.length
  ));

  return {
    needsOnboarding,
    isLoading,
    preferences,
  };
}