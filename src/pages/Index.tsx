import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Package, Settings, User } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">
              Scooter Support
            </CardTitle>
            <CardDescription>
              Your electric scooter support portal
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Get instant support for your electric scooter, track orders, and manage your account.
            </p>
            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link to="/login">Customer Login</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/login">Admin Access</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const features = user?.role === 'ADMIN' 
    ? [
        {
          title: 'Admin Dashboard',
          description: 'Manage users, FAQs, and support tickets',
          icon: Settings,
          link: '/admin',
        },
      ]
    : [
        {
          title: 'Support Chat',
          description: 'Get instant help with your scooter',
          icon: MessageCircle,
          link: '/chat',
        },
        {
          title: 'My Orders',
          description: 'Track your order status and delivery',
          icon: Package,
          link: '/orders',
        },
        {
          title: 'My Profile',
          description: 'Update your account information',
          icon: User,
          link: '/profile',
        },
      ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.name || user?.phone}!
        </h1>
        <p className="text-muted-foreground">
          What would you like to do today?
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Icon className="h-6 w-6 text-primary" />
                  <CardTitle>{feature.title}</CardTitle>
                </div>
                <CardDescription>
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link to={feature.link}>Access</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Index;
