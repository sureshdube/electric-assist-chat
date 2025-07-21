import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Chat: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Support Chat</CardTitle>
          <CardDescription>
            Get help with your electric scooter
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Chat interface will be implemented here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Chat;