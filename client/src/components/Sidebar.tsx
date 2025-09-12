import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";

export function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  const { data: articles = [] } = useQuery({
    queryKey: ["/api/articles"],
    enabled: !!user,
  });

  const { data: savedArticles = [] } = useQuery({
    queryKey: ["/api/saved-articles"],
    enabled: !!user,
  });

  const { data: drafts = [] } = useQuery({
    queryKey: ["/api/drafts"],
    enabled: !!user,
  });

  const navItems = [
    {
      href: "/feed",
      label: "Feed",
      icon: "fas fa-home",
      count: articles.length,
      active: location === "/" || location === "/feed",
    },
    {
      href: "/saved",
      label: "Saved Articles",
      icon: "fas fa-bookmark",
      count: savedArticles.length,
      active: location === "/saved",
    },
    {
      href: "/drafts",
      label: "Drafts", 
      icon: "fas fa-edit",
      count: drafts.length,
      active: location === "/drafts",
    },
    {
      href: "/sources",
      label: "Sources",
      icon: "fas fa-rss",
      active: location === "/sources",
    },
    {
      href: "/weekly-roundup",
      label: "Weekly Roundup",
      icon: "fas fa-calendar-week",
      active: location === "/weekly-roundup",
    },
    {
      href: "#",
      label: "Analytics",
      icon: "fas fa-chart-line",
      active: false,
    },
  ];

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Sidebar Header */}
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/">
          <div className="flex items-center space-x-3 cursor-pointer">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-brain text-primary-foreground text-sm"></i>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-sidebar-foreground">AI News</h1>
              <p className="text-xs text-muted-foreground">Commentator</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                item.active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <i className={`${item.icon} w-4`}></i>
              <span className={item.active ? "font-medium" : ""}>{item.label}</span>
              {item.count !== undefined && (
                <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-md ${
                  item.active 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground"
                }`}>
                  {item.count}
                </span>
              )}
            </div>
          </Link>
        ))}
      </nav>

      {/* Keyboard shortcuts hint */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="bg-muted rounded-lg p-3">
          <h4 className="text-xs font-semibold text-foreground mb-2">Quick Actions</h4>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Navigate</span>
              <kbd className="bg-background px-1.5 py-0.5 rounded text-xs">J/K</kbd>
            </div>
            <div className="flex justify-between">
              <span>Elaborate</span>
              <kbd className="bg-background px-1.5 py-0.5 rounded text-xs">E</kbd>
            </div>
            <div className="flex justify-between">
              <span>Save</span>
              <kbd className="bg-background px-1.5 py-0.5 rounded text-xs">S</kbd>
            </div>
          </div>
        </div>
      </div>

      {/* Profile section */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <span className="text-xs font-semibold text-primary-foreground">
              {user?.firstName?.[0] || 'U'}{user?.lastName?.[0] || ''}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate" data-testid="text-user-name">
              {user?.firstName} {user?.lastName || 'User'}
            </p>
            <p className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
              {user?.email || 'user@example.com'}
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => window.location.href = '/api/logout'}
            className="text-muted-foreground hover:text-foreground p-1"
            data-testid="button-logout"
          >
            <i className="fas fa-sign-out-alt text-sm"></i>
          </Button>
        </div>
      </div>
    </aside>
  );
}
