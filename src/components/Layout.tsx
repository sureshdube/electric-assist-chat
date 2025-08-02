import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  MessageCircle, 
  Package, 
  User, 
  Settings, 
  LogOut,
  Menu,
  ChevronRight,
  Bell,
  Search
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/ui/theme-toggle';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  const customerNavItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/chat', icon: MessageCircle, label: 'Support Chat' },
    { to: '/orders', icon: Package, label: 'My Orders' },
    { to: '/profile', icon: User, label: 'Profile' },
  ];

  const adminNavItems = [
    { to: '/admin', icon: Settings, label: 'Dashboard' },
  ];

  const navItems = isAdmin ? adminNavItems : customerNavItems;

  // Generate breadcrumbs
  const getBreadcrumbs = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs = [{ label: 'Home', to: '/' }];
    
    pathSegments.forEach((segment, index) => {
      const path = '/' + pathSegments.slice(0, index + 1).join('/');
      const label = segment.charAt(0).toUpperCase() + segment.slice(1);
      breadcrumbs.push({ label, to: path });
    });
    
    return breadcrumbs;
  };

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Home className="h-4 w-4 text-primary-foreground" />
          </div>
          <h2 className="text-lg font-semibold text-primary">
            Scooter Support
          </h2>
        </div>
        {user && (
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {user.name || user.phone}
            </p>
            <Badge variant="secondary" className="text-xs">
              {user.role === 'ADMIN' ? 'Administrator' : 'Customer'}
            </Badge>
          </div>
        )}
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 bg-primary-foreground rounded-full"></div>
              )}
            </Link>
          );
        })}
      </nav>

      {isAuthenticated && (
        <div className="p-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between">
            <ThemeToggle />
            <Button
              variant="ghost"
              className="justify-start gap-3 text-muted-foreground hover:text-foreground"
              onClick={logout}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="md:hidden border-b border-border bg-card sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Home className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-primary">
                Scooter Support
              </h1>
              {user && (
                <p className="text-xs text-muted-foreground">
                  {user.name || user.phone}
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <>
                <ThemeToggle />
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-4 w-4" />
                  <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs">
                    2
                  </Badge>
                </Button>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80 p-0">
                    <NavContent />
                  </SheetContent>
                </Sheet>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Desktop Sidebar */}
        {isAuthenticated && (
          <div className="hidden md:flex w-64 border-r border-border bg-card min-h-screen">
            <NavContent />
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-screen">
          {/* Breadcrumbs */}
          {isAuthenticated && (
            <div className="border-b border-border bg-background/50 backdrop-blur-sm">
              <div className="px-6 py-3">
                <nav className="flex items-center space-x-1 text-sm text-muted-foreground">
                  {getBreadcrumbs().map((breadcrumb, index) => (
                    <React.Fragment key={breadcrumb.to}>
                      {index > 0 && <ChevronRight className="h-4 w-4" />}
                      <Link
                        to={breadcrumb.to}
                        className={`hover:text-foreground transition-colors ${
                          index === getBreadcrumbs().length - 1 ? 'text-foreground font-medium' : ''
                        }`}
                      >
                        {breadcrumb.label}
                      </Link>
                    </React.Fragment>
                  ))}
                </nav>
              </div>
            </div>
          )}
          
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;