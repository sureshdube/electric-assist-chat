import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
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
  }

  async sendOtp(sendOtpDto: SendOtpDto) {
    const { phone } = sendOtpDto;
    
    let user = await this.userRepository.findOne({ where: { phone } });
    
    if (!user) {
      user = this.userRepository.create({
        phone,
        role: UserRole.CUSTOMER,
      });
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otpCode = otpCode;
    user.otpExpiry = otpExpiry;
    
    await this.userRepository.save(user);

    // Send OTP via Email if email is available
    if (user.email) {
      try {
        await this.sendOtpEmail(user.email, otpCode);
        console.log(`OTP sent to ${user.email} for phone ${phone}: ${otpCode}`);
      } catch (error) {
        console.error('Failed to send OTP email:', error);
        // Continue without failing - OTP is still generated
      }
    } else {
      console.log(`OTP for ${phone}: ${otpCode} (no email configured)`);
    }

    return { message: 'OTP sent successfully' };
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
    
    const user = await this.userRepository.findOne({
      where: { phone, role: UserRole.ADMIN },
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

  private async sendOtpEmail(email: string, otpCode: string): Promise<void> {
    const mailOptions = {
      from: process.env.GMAIL_USER || 'noreply@scootersupport.com',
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

    await this.transporter.sendMail(mailOptions);
  }
}