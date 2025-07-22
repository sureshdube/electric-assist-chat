import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'mock-service' });
});

// Mock payment gateway endpoints
app.post('/api/payment/process', (req, res) => {
  const { amount, orderId } = req.body;
  
  // Simulate processing delay
  setTimeout(() => {
    res.json({
      success: true,
      transactionId: `txn_${Math.random().toString(36).substr(2, 9)}`,
      orderId,
      amount,
      status: 'completed'
    });
  }, 1000);
});

// Mock SMS service endpoint
app.post('/api/sms/send', (req, res) => {
  const { phone, message } = req.body;
  
  console.log(`Mock SMS sent to ${phone}: ${message}`);
  
  res.json({
    success: true,
    messageId: `msg_${Math.random().toString(36).substr(2, 9)}`,
    status: 'sent'
  });
});

// Mock notification service
app.post('/api/notifications/push', (req, res) => {
  const { userId, title, body } = req.body;
  
  console.log(`Mock notification sent to user ${userId}: ${title} - ${body}`);
  
  res.json({
    success: true,
    notificationId: `notif_${Math.random().toString(36).substr(2, 9)}`,
    status: 'delivered'
  });
});

app.listen(PORT, () => {
  console.log(`Mock service running on port ${PORT}`);
});