import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { authenticator } from 'otplib';
import * as nodemailer from 'nodemailer';
import { User, UserRole } from '../database/entities';
import { LoginDto, RegisterAdminDto, VerifyOtpDto, SendOtpDto } from './dto';

@Injectable()
export class AuthService {
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {
    // Configure nodemailer with Gmail SMTP
    this.transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER || 'your-email@gmail.com',
        pass: process.env.GMAIL_APP_PASSWORD || 'your-app-password',
      },
    });

    // Test the email configuration on startup
    this.testEmailConfiguration();
  }

  async sendOtp(sendOtpDto: SendOtpDto) {
    const { phone, email } = sendOtpDto;
    
    console.log(`[OTP] Attempting to send OTP to phone: ${phone}, email: ${email}`);
    console.log(`[OTP] Gmail config - User: ${process.env.GMAIL_USER ? 'SET' : 'NOT SET'}, Password: ${process.env.GMAIL_APP_PASSWORD ? 'SET' : 'NOT SET'}`);
    
    let user = await this.userRepository.findOne({ where: { phone } });
    
    if (!user) {
      user = this.userRepository.create({
        phone,
        email: email || null,
        role: UserRole.CUSTOMER,
      });
    } else if (email && !user.email) {
      user.email = email;
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otpCode = otpCode;
    user.otpExpiry = otpExpiry;
    
    await this.userRepository.save(user);

    let otpSent = false;
    let errorMessage = '';

    // Try to send OTP via Email
    if (user.email) {
      try {
        await this.sendOtpEmail(user.email, otpCode);
        console.log(`OTP sent to ${user.email} for phone ${phone}: ${otpCode}`);
        otpSent = true;
      } catch (error) {
        console.error('Failed to send OTP email:', error);
        errorMessage = 'Email service unavailable. ';
      }
    }

    // Try to send OTP via SMS (if email failed or not available)
    if (!otpSent) {
      try {
        await this.sendOtpSms(phone, otpCode);
        console.log(`OTP sent via SMS to ${phone}: ${otpCode}`);
        otpSent = true;
      } catch (error) {
        console.error('Failed to send OTP SMS:', error);
        errorMessage += 'SMS service unavailable. ';
      }
    }

    // For development: always log the OTP
    console.log(`Development OTP for ${phone}: ${otpCode}`);

    if (!otpSent) {
      const fullError = `Failed to send OTP: ${errorMessage}Gmail config: ${process.env.GMAIL_USER ? 'User configured' : 'User missing'}, ${process.env.GMAIL_APP_PASSWORD ? 'Password configured' : 'Password missing'}. Please try again later.`;
      console.error(`[OTP] ${fullError}`);
      throw new BadRequestException(fullError);
    }

    return { 
      message: 'OTP sent successfully',
      sentVia: user.email ? 'email' : 'sms'
    };
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const { phone, otpCode } = verifyOtpDto;
    
    const user = await this.userRepository.findOne({ where: { phone } });
    
    if (!user || !user.otpCode || !user.otpExpiry) {
      throw new UnauthorizedException('Invalid OTP');
    }

    if (user.otpExpiry < new Date()) {
      throw new UnauthorizedException('OTP expired');
    }

    if (user.otpCode !== otpCode) {
      throw new UnauthorizedException('Invalid OTP');
    }

    user.isVerified = true;
    user.otpCode = null;
    user.otpExpiry = null;
    
    await this.userRepository.save(user);

    const payload = { sub: user.id, phone: user.phone, role: user.role };
    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async registerAdmin(registerAdminDto: RegisterAdminDto) {
    const { phone, email, name, password } = registerAdminDto;
    
    const existingUser = await this.userRepository.findOne({
      where: [{ phone }, { email }],
    });
    
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const admin = this.userRepository.create({
      phone,
      email,
      name,
      passwordHash: hashedPassword,
      role: UserRole.ADMIN,
      isVerified: true,
    });

    await this.userRepository.save(admin);

    const payload = { sub: admin.id, phone: admin.phone, role: admin.role };
    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      user: {
        id: admin.id,
        phone: admin.phone,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    };
  }

  async loginAdmin(loginDto: LoginDto) {
    const { phone, password } = loginDto;
    
    // For admin login, check both phone and email
    const user = await this.userRepository.findOne({
      where: [
        { phone, role: UserRole.ADMIN },
        { email: phone, role: UserRole.ADMIN } // Allow email as phone field for admin login
      ],
    });
    
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, phone: user.phone, role: user.role };
    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async validateUser(userId: string): Promise<User> {
    return this.userRepository.findOne({ where: { id: userId } });
  }

  private async testEmailConfiguration(): Promise<void> {
    try {
      if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
        console.warn('[EMAIL] Gmail credentials not configured. Email OTP will not work.');
        return;
      }
      
      await this.transporter.verify();
      console.log('[EMAIL] Gmail SMTP configuration verified successfully');
    } catch (error) {
      console.error('[EMAIL] Gmail SMTP configuration error:', error.message);
      console.error('[EMAIL] Make sure GMAIL_USER and GMAIL_APP_PASSWORD are correctly set');
    }
  }

  private async sendOtpEmail(email: string, otpCode: string): Promise<void> {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      throw new Error('Gmail credentials not configured');
    }

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Your OTP for Scooter Support Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Scooter Support Portal</h2>
          <p>Your One-Time Password (OTP) is:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; margin: 20px 0;">
            ${otpCode}
          </div>
          <p>This OTP will expire in 10 minutes.</p>
          <p>If you didn't request this OTP, please ignore this email.</p>
        </div>
      `,
    };

    console.log(`[EMAIL] Attempting to send OTP to ${email}`);
    await this.transporter.sendMail(mailOptions);
    console.log(`[EMAIL] OTP sent successfully to ${email}`);
  }

  private async sendOtpSms(phone: string, otpCode: string): Promise<void> {
    // SMS implementation using Twilio or similar service
    // For development, we'll log the SMS instead
    console.log(`SMS to ${phone}: Your Scooter Support OTP is: ${otpCode}. Valid for 10 minutes.`);
    
    // Uncomment and configure for production SMS service:
    /*
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;
    
    if (!accountSid || !authToken || !fromNumber) {
      throw new Error('SMS service not configured');
    }
    
    const client = require('twilio')(accountSid, authToken);
    
    await client.messages.create({
      body: `Your Scooter Support OTP is: ${otpCode}. Valid for 10 minutes.`,
      from: fromNumber,
      to: phone
    });
    */
  }
}