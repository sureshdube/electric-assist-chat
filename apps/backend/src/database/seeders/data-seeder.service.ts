import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole, FAQ } from '../entities';

@Injectable()
export class DataSeederService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(FAQ)
    private faqRepository: Repository<FAQ>,
  ) {}

  async seedAdminUser() {
    const adminEmail = 'sureshsavemysocial2@gmail.com';
    const adminPassword = 'test';

    // Check if admin already exists
    const existingAdmin = await this.userRepository.findOne({
      where: { email: adminEmail, role: UserRole.ADMIN },
    });

    if (existingAdmin) {
      console.log('Admin user already exists, skipping creation');
      return existingAdmin;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    const admin = this.userRepository.create({
      phone: '+1234567890', // Default phone for admin
      email: adminEmail,
      name: 'Admin User',
      passwordHash: hashedPassword,
      role: UserRole.ADMIN,
      isVerified: true,
    });

    await this.userRepository.save(admin);
    console.log('Admin user created successfully');
    return admin;
  }

  async seedFAQs() {
    const predefinedFAQs = [
      {
        question: "How do I charge my electric scooter?",
        answer: "To charge your electric scooter, follow these steps: 1) Ensure the scooter is turned off, 2) Connect the charger to the charging port (usually located under a rubber cover), 3) Plug the charger into a wall outlet, 4) The LED indicator will show red while charging and green when fully charged. A full charge typically takes 3-6 hours.",
        keywords: ["charge", "charging", "battery", "charger", "plug", "power"]
      },
      {
        question: "What is the maximum speed of the scooter?",
        answer: "Most electric scooters have a maximum speed between 15-25 mph (24-40 km/h), depending on the model. The speed can be affected by factors like rider weight, terrain, battery level, and weather conditions. Always check your local laws for speed limits on electric scooters.",
        keywords: ["speed", "maximum", "fast", "mph", "kmh", "velocity"]
      },
      {
        question: "How far can I travel on a single charge?",
        answer: "The range on a single charge varies by model but typically ranges from 15-40 miles (24-64 km). Factors affecting range include: rider weight, terrain (hills reduce range), riding style, weather conditions, and battery age. For best range, maintain steady speeds and keep tires properly inflated.",
        keywords: ["range", "distance", "miles", "kilometers", "travel", "battery life"]
      },
      {
        question: "How do I fold/unfold my scooter?",
        answer: "To fold: 1) Ensure the scooter is off and stable, 2) Locate the folding mechanism (usually a lever or latch near the stem base), 3) Release the latch and gently fold the stem down. To unfold: 1) Lift the stem upright, 2) Ensure it clicks or locks into place, 3) Check that it's securely locked before riding.",
        keywords: ["fold", "unfold", "folding", "compact", "storage", "mechanism"]
      },
      {
        question: "What should I do if my scooter won't turn on?",
        answer: "If your scooter won't turn on, try these troubleshooting steps: 1) Check if the battery is charged, 2) Ensure all connections are secure, 3) Look for any error codes on the display, 4) Try turning it off and on again, 5) Check if the power button needs to be held for a few seconds. If none of these work, contact customer support.",
        keywords: ["won't turn on", "power", "not working", "dead", "troubleshooting", "error"]
      },
      {
        question: "How do I maintain my electric scooter?",
        answer: "Regular maintenance includes: 1) Keep the scooter clean and dry, 2) Check tire pressure regularly, 3) Tighten loose bolts and screws, 4) Keep the battery charged (don't let it completely drain), 5) Store in a dry place, 6) Check brakes regularly, 7) Lubricate moving parts as needed. Schedule professional maintenance every 6 months or 500 miles.",
        keywords: ["maintenance", "care", "clean", "service", "upkeep", "repair"]
      },
      {
        question: "What safety gear should I wear?",
        answer: "Essential safety gear includes: 1) Helmet (most important - always wear one), 2) Knee and elbow pads, 3) Reflective clothing for visibility, 4) Closed-toe shoes with good grip, 5) Gloves for better grip. Always follow local traffic laws and ride defensively. Consider additional lighting for night riding.",
        keywords: ["safety", "helmet", "gear", "protection", "pads", "clothing"]
      },
      {
        question: "Can I ride my scooter in the rain?",
        answer: "Most electric scooters have some water resistance (IP rating), but it's generally not recommended to ride in heavy rain. Light drizzle may be okay for some models, but always check your scooter's IP rating. Rain reduces traction, visibility, and can damage electrical components. If you must ride in wet conditions, go slowly and avoid puddles.",
        keywords: ["rain", "water", "wet", "weather", "waterproof", "IP rating"]
      },
      {
        question: "How do I check my scooter's tire pressure?",
        answer: "To check tire pressure: 1) Locate the recommended PSI on the tire sidewall, 2) Use a tire pressure gauge or pump with gauge, 3) Remove the valve cap and press the gauge firmly onto the valve, 4) Read the pressure and compare to recommended PSI, 5) Add or release air as needed. Check pressure weekly for optimal performance and safety.",
        keywords: ["tire pressure", "PSI", "tires", "gauge", "air", "inflation"]
      },
      {
        question: "What's the weight limit for the scooter?",
        answer: "Weight limits vary by model but typically range from 220-330 lbs (100-150 kg). Exceeding the weight limit can affect performance, safety, and warranty coverage. The weight limit includes the rider plus any cargo. Always check your specific model's specifications in the user manual for exact limits.",
        keywords: ["weight limit", "capacity", "maximum weight", "load", "rider weight"]
      }
    ];

    // Check if FAQs already exist
    const existingFAQCount = await this.faqRepository.count();
    if (existingFAQCount >= predefinedFAQs.length) {
      console.log('FAQs already seeded, skipping creation');
      return;
    }

    // Get admin user to associate with FAQs
    const admin = await this.userRepository.findOne({
      where: { role: UserRole.ADMIN },
    });

    if (!admin) {
      throw new Error('Admin user not found. Please seed admin user first.');
    }

    // Create FAQs
    for (const faqData of predefinedFAQs) {
      const existingFAQ = await this.faqRepository.findOne({
        where: { question: faqData.question },
      });

      if (!existingFAQ) {
        const faq = this.faqRepository.create({
          question: faqData.question,
          answer: faqData.answer,
          keywords: faqData.keywords,
          isActive: true,
          createdBy: admin,
          createdById: admin.id,
        });

        await this.faqRepository.save(faq);
        console.log(`FAQ created: ${faqData.question.substring(0, 50)}...`);
      }
    }

    console.log('All FAQs seeded successfully');
  }

  async seedAll() {
    console.log('Starting data seeding...');
    
    try {
      await this.seedAdminUser();
      await this.seedFAQs();
      console.log('Data seeding completed successfully');
    } catch (error) {
      console.error('Error during data seeding:', error);
      throw error;
    }
  }
}