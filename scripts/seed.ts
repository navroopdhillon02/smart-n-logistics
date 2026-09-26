import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

console.log('MONGODB_URI:', process.env.MONGODB_URI);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'loaded' : 'NOT LOADED');

import connectDB from '../lib/mongodb';
import User from '../models/User';
import Service from '../models/Service';

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@snls.com' });
    if (!adminExists) {
      const admin = await User.create({
        email: 'admin@snls.com',
        password: 'mang587@1797HSD',
        name: 'Hardyal Singh',
        role: 'head',
        isActive: true
      });
      console.log('✓ Admin user created:', admin.email);
    } else {
      console.log('✓ Admin user already exists');
    }

    // Create sample services
    const servicesData = [
      {
        title: 'Road Freight',
        description: 'Comprehensive road transport solutions including Full Truck Load (FTL), Less Than Truck Load (LTL) services across India',
        icon: '🚚',
        features: ['Pan-India Network', 'GPS Tracking', 'Express Delivery Options'],
        isActive: true
      },
      {
        title: 'Warehousing Solutions',
        description: 'State-of-the-art warehousing facilities for short-term and long-term storage with inventory management systems.',
        icon: '📦',
        features: ['Climate Control', '24/7 Security', 'Inventory Management'],
        isActive: true
      },
      {
        title: 'Supply Chain Management',
        description: 'End-to-end supply chain optimization to reduce costs and improve efficiency for your manufacturing or retail business.',
        icon: '⛓️',
        features: ['Consulting', 'Process Optimization', 'Vendor Management'],
        isActive: true
      },
      {
        title: 'Last Mile Delivery',
        description: 'Reliable last-mile delivery services for e-commerce and retail businesses to ensure customer satisfaction.',
        icon: '🎯',
        features: ['Same-day Delivery', 'Proof of Delivery', 'Real-time Updates'],
        isActive: true
      },
      {
        title: 'Rail Freight Logistics',
        description: 'Cost-effective bulk transportation solutions utilizing India\'s extensive railway network for heavy goods.',
        icon: '🚂',
        features: ['Bulk Transport', 'Cost Efficiency', 'Eco-Friendly Options'],
        isActive: true
      },
      {
        title: 'Port Logistics',
        description: 'Seamless coordination for import/export cargo movement from major Indian ports to inland destinations.',
        icon: '⚓',
        features: ['Customs Clearance Support', 'Container Transport', 'Port-to-Door'],
        isActive: true
      }
    ];

    for (const serviceData of servicesData) {
      const exists = await Service.findOne({ title: serviceData.title });
      if (!exists) {
        await Service.create(serviceData);
        console.log('✓ Service created:', serviceData.title);
      } else {
        console.log('✓ Service already exists:', serviceData.title);
      }
    }

    console.log('\n✅ Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
