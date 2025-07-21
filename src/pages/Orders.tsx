import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Orders: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>My Orders</CardTitle>
          <CardDescription>
            Track your scooter orders and delivery status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Order management interface will be implemented here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Orders;