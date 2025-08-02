import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Package, Settings, User, Zap, Shield, Clock, Headphones } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        {/* Hero Section */}
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-6">
              <Zap className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
              Electric Scooter
              <span className="text-primary block">Support Portal</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8">
              Get instant support for your electric scooter, track orders, and manage your account with our comprehensive customer support platform.
            </p>
            
            {/* Feature Highlights */}
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
              <div className="flex items-center gap-3 p-4 bg-white/80 dark:bg-gray-800/80 rounded-lg backdrop-blur-sm">
                <Clock className="h-6 w-6 text-primary" />
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900 dark:text-white">24/7 Support</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Always here to help</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white/80 dark:bg-gray-800/80 rounded-lg backdrop-blur-sm">
                <Headphones className="h-6 w-6 text-primary" />
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Live Chat</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Instant assistance</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white/80 dark:bg-gray-800/80 rounded-lg backdrop-blur-sm">
                <Shield className="h-6 w-6 text-primary" />
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Secure</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Your data is protected</p>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="text-lg px-8 py-6">
                <Link to="/login">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Get Started
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6">
                <Link to="/admin/login">
                  <Settings className="mr-2 h-5 w-5" />
                  Admin Access
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const features = user?.role === 'ADMIN' 
    ? [
        {
          title: 'Admin Dashboard',
          description: 'Manage users, FAQs, and support tickets with comprehensive analytics',
          icon: Settings,
          link: '/admin',
          color: 'bg-purple-500',
        },
      ]
    : [
        {
          title: 'Support Chat',
          description: 'Get instant help with your scooter issues via AI-powered chat',
          icon: MessageCircle,
          link: '/chat',
          color: 'bg-blue-500',
        },
        {
          title: 'My Orders',
          description: 'Track your order status, delivery updates, and purchase history',
          icon: Package,
          link: '/orders',
          color: 'bg-green-500',
        },
        {
          title: 'My Profile',
          description: 'Update your account information and manage preferences',
          icon: User,
          link: '/profile',
          color: 'bg-orange-500',
        },
      ];

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-primary rounded-full mb-4">
          <Zap className="h-6 w-6 text-primary-foreground" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground">
          Welcome back, {user?.name || user?.phone}!
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          What would you like to do today? We're here to help with all your electric scooter needs.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Card key={index} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-0 shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${feature.color} text-white`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </div>
                <CardDescription className="text-base leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full group-hover:scale-105 transition-transform">
                  <Link to={feature.link}>
                    <Icon className="mr-2 h-4 w-4" />
                    Access {feature.title}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Stats */}
      {user?.role !== 'ADMIN' && (
        <div className="max-w-4xl mx-auto">
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 text-center">Quick Access</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">Support Available</div>
                </div>
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary">Instant</div>
                  <div className="text-sm text-muted-foreground">Chat Response</div>
                </div>
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary">Secure</div>
                  <div className="text-sm text-muted-foreground">Data Protection</div>
                </div>
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary">Mobile</div>
                  <div className="text-sm text-muted-foreground">Optimized</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Index;
