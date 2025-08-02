import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Phone, Mail, Lock, ArrowLeft, CheckCircle, Clock } from 'lucide-react';

const Login: React.FC = () => {
  const [step, setStep] = useState<'phone' | 'email' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpSent, setOtpSent] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = (location.state as any)?.from?.pathname || '/chat';

  // Countdown timer for OTP resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      toast.error('Please enter your phone number');
      return;
    }
    setStep('email');
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    try {
      await authAPI.sendOtp(phone, email);
      toast.success('OTP sent successfully! Check your email or phone.');
      setStep('otp');
      setOtpSent(true);
      setCountdown(30); // 30 second countdown
    } catch (error) {
      console.error('OTP send error:', error);
      toast.error('Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return; // Prevent multiple characters
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.verifyOtp(phone, otpString);
      login(response.data.access_token, response.data.user);
      toast.success('Login successful! Welcome back.');
      navigate(from, { replace: true });
    } catch (error) {
      console.error('OTP verify error:', error);
      toast.error('Invalid or expired OTP. Please try again.');
      setOtp(['', '', '', '', '', '']); // Reset OTP input
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    
    setIsLoading(true);
    try {
      await authAPI.sendOtp(phone, email);
      toast.success('OTP resent successfully!');
      setCountdown(30);
    } catch (error) {
      toast.error('Failed to resend OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStepProgress = () => {
    switch (step) {
      case 'phone': return 33;
      case 'email': return 66;
      case 'otp': return 100;
      default: return 0;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary rounded-full">
            <Lock className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-primary">
              Scooter Support
            </CardTitle>
            <CardDescription className="text-base">
              {step === 'phone' && 'Enter your phone number to get started'}
              {step === 'email' && 'Provide your email for reliable OTP delivery'}
              {step === 'otp' && 'Enter the 6-digit code sent to your device'}
            </CardDescription>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Phone</span>
              <span>Email</span>
              <span>Verify</span>
            </div>
            <Progress value={getStepProgress()} className="h-2" />
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {step === 'phone' && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">
                  Phone Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  We'll use this to send you a verification code
                </p>
              </div>
              <Button type="submit" className="w-full" size="lg">
                Continue
              </Button>
            </form>
          )}

          {step === 'email' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <CheckCircle className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-blue-700 dark:text-blue-300">
                  Phone number verified: {phone}
                </span>
              </div>
              
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email Address (Optional)
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your-email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Provide email for reliable OTP delivery. SMS will be used if not provided.
                  </p>
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                  {isLoading ? 'Sending OTP...' : 'Send OTP'}
                </Button>
              </form>
              
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setStep('phone')}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Phone Number
              </Button>
            </div>
          )}

          {step === 'otp' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-700 dark:text-green-300">
                  OTP sent to {email || phone}
                </span>
              </div>
              
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-sm font-medium">Enter 6-digit OTP</Label>
                  <div className="flex gap-2 justify-center">
                    {otp.map((digit, index) => (
                      <Input
                        key={index}
                        id={`otp-${index}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className="w-12 h-12 text-center text-lg font-semibold"
                        autoFocus={index === 0}
                      />
                    ))}
                  </div>
                </div>
                
                <Button type="submit" className="w-full" size="lg" disabled={isLoading || otp.join('').length !== 6}>
                  {isLoading ? 'Verifying...' : 'Verify & Login'}
                </Button>
              </form>
              
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    className="flex-1"
                    onClick={() => setStep('email')}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={handleResendOtp}
                    disabled={isLoading || countdown > 0}
                  >
                    {countdown > 0 ? (
                      <>
                        <Clock className="mr-2 h-4 w-4" />
                        {countdown}s
                      </>
                    ) : (
                      'Resend OTP'
                    )}
                  </Button>
                </div>
                
                {countdown > 0 && (
                  <p className="text-xs text-center text-muted-foreground">
                    You can resend OTP in {countdown} seconds
                  </p>
                )}
              </div>
            </div>
          )}
          
          <div className="pt-4 border-t">
            <Link
              to="/admin/login"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              Admin Login →
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;