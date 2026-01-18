import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================
  // 1. CREATE SUBSCRIPTION PLANS
  // ============================================
  console.log('Creating subscription plans...');

  const freePlan = await prisma.plan.upsert({
    where: { name: 'Free' },
    update: {},
    create: {
      name: 'Free',
      description: 'Perfect for getting started',
      monthlyPrice: 0,
      yearlyPrice: 0,
      currency: 'INR',
      maxUsers: 1,
      maxProducts: 5,
      maxLeadsPerMonth: 10,
      customBranding: false,
      advancedAnalytics: false,
      apiAccess: 'none',
      supportLevel: 'community',
      ssoEnabled: false,
      trialDays: 0,
      isActive: true,
    },
  });

  const basicPlan = await prisma.plan.upsert({
    where: { name: 'Basic' },
    update: {},
    create: {
      name: 'Basic',
      description: 'For small teams',
      monthlyPrice: 99900, // ₹999 in paise
      yearlyPrice: 999000, // ₹9,990 (17% discount)
      currency: 'INR',
      maxUsers: 3,
      maxProducts: 25,
      maxLeadsPerMonth: 50,
      customBranding: false,
      advancedAnalytics: false,
      apiAccess: 'basic',
      supportLevel: 'email',
      ssoEnabled: false,
      trialDays: 30,
      isActive: true,
    },
  });

  const professionalPlan = await prisma.plan.upsert({
    where: { name: 'Professional' },
    update: {},
    create: {
      name: 'Professional',
      description: 'For growing businesses',
      monthlyPrice: 849900, // ₹8,499 in paise
      yearlyPrice: 8499000, // ₹84,990 (17% discount)
      currency: 'INR',
      maxUsers: 25,
      maxProducts: 500,
      maxLeadsPerMonth: 1000,
      customBranding: true,
      advancedAnalytics: true,
      apiAccess: 'full',
      supportLevel: 'priority_email',
      ssoEnabled: false,
      trialDays: 30,
      isActive: true,
    },
  });

  const enterprisePlan = await prisma.plan.upsert({
    where: { name: 'Enterprise' },
    update: {},
    create: {
      name: 'Enterprise',
      description: 'For large organizations',
      monthlyPrice: 2499900, // ₹24,999 in paise
      yearlyPrice: 24999000, // ₹2,49,990 (17% discount)
      currency: 'INR',
      maxUsers: null, // Unlimited
      maxProducts: null, // Unlimited
      maxLeadsPerMonth: null, // Unlimited
      customBranding: true,
      advancedAnalytics: true,
      apiAccess: 'full_webhooks',
      supportLevel: 'dedicated',
      ssoEnabled: true,
      trialDays: 30,
      isActive: true,
    },
  });

  console.log('✅ Plans created');

  // ============================================
  // 2. CREATE ROLES
  // ============================================
  console.log('Creating roles...');

  const superAdminRole = await prisma.role.upsert({
    where: { name: 'SUPER_ADMIN' },
    update: {},
    create: {
      name: 'SUPER_ADMIN',
      description: 'Full system access',
    },
  });

  const tenantAdminRole = await prisma.role.upsert({
    where: { name: 'TENANT_ADMIN' },
    update: {},
    create: {
      name: 'TENANT_ADMIN',
      description: 'Tenant administrator',
    },
  });

  const staffRole = await prisma.role.upsert({
    where: { name: 'STAFF' },
    update: {},
    create: {
      name: 'STAFF',
      description: 'Regular staff member',
    },
  });

  console.log('✅ Roles created');

  // ============================================
  // 3. CREATE SUPER ADMIN USER
  // ============================================
  console.log('Creating super admin user...');

  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@autoxcommerce.com' },
    update: {},
    create: {
      email: 'admin@autoxcommerce.com',
      password: hashedPassword,
      firstName: 'Super',
      lastName: 'Admin',
      phone: '+919876543210',
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: superAdmin.id,
        roleId: superAdminRole.id,
      },
    },
    update: {},
    create: {
      userId: superAdmin.id,
      roleId: superAdminRole.id,
    },
  });

  console.log('✅ Super admin created');
  console.log(`   Email: admin@autoxcommerce.com`);
  console.log(`   Password: Admin@123`);

  // ============================================
  // 4. CREATE SAMPLE TENANTS
  // ============================================
  console.log('Creating sample tenants...');

  // Tenant 1: Zahera (Professional Plan - Active)
  const zaheraTenant = await prisma.tenant.upsert({
    where: { subdomain: 'zahera' },
    update: {},
    create: {
      name: 'Zahera Electronics',
      subdomain: 'zahera',
      email: 'admin@zahera.com',
      themeMode: 'light',
      primaryColor: '#3B82F6',
      secondaryColor: '#8B5CF6',
      status: 'active',
    },
  });

  const zaheraAdmin = await prisma.user.create({
    data: {
      email: 'admin@zahera.com',
      password: await bcrypt.hash('Zahera@123', 10),
      firstName: 'Zahera',
      lastName: 'Admin',
      phone: '+919876543211',
      tenantId: zaheraTenant.id,
      isActive: true,
    },
  });

  await prisma.userRole.create({
    data: {
      userId: zaheraAdmin.id,
      roleId: tenantAdminRole.id,
    },
  });

  await prisma.subscription.create({
    data: {
      tenantId: zaheraTenant.id,
      planId: professionalPlan.id,
      status: 'active',
      trialEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      billingCycle: 'monthly',
    },
  });

  // Tenant 2: TechMart (Basic Plan - Trial)
  const techmartTenant = await prisma.tenant.upsert({
    where: { subdomain: 'techmart' },
    update: {},
    create: {
      name: 'TechMart Solutions',
      subdomain: 'techmart',
      email: 'admin@techmart.com',
      themeMode: 'dark',
      primaryColor: '#10B981',
      secondaryColor: '#F59E0B',
      status: 'active',
    },
  });

  const techmartAdmin = await prisma.user.create({
    data: {
      email: 'admin@techmart.com',
      password: await bcrypt.hash('Techmart@123', 10),
      firstName: 'TechMart',
      lastName: 'Admin',
      phone: '+919876543212',
      tenantId: techmartTenant.id,
      isActive: true,
    },
  });

  await prisma.userRole.create({
    data: {
      userId: techmartAdmin.id,
      roleId: tenantAdminRole.id,
    },
  });

  await prisma.subscription.create({
    data: {
      tenantId: techmartTenant.id,
      planId: basicPlan.id,
      status: 'trial',
      trialEnds: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days remaining
      billingCycle: 'monthly',
    },
  });

  // Tenant 3: FreeStore (Free Plan)
  const freestoreTenant = await prisma.tenant.upsert({
    where: { subdomain: 'freestore' },
    update: {},
    create: {
      name: 'FreeStore Demo',
      subdomain: 'freestore',
      email: 'admin@freestore.com',
      themeMode: 'light',
      primaryColor: '#EF4444',
      secondaryColor: '#F97316',
      status: 'active',
    },
  });

  const freestoreAdmin = await prisma.user.create({
    data: {
      email: 'admin@freestore.com',
      password: await bcrypt.hash('Freestore@123', 10),
      firstName: 'FreeStore',
      lastName: 'Admin',
      phone: '+919876543213',
      tenantId: freestoreTenant.id,
      isActive: true,
    },
  });

  await prisma.userRole.create({
    data: {
      userId: freestoreAdmin.id,
      roleId: tenantAdminRole.id,
    },
  });

  await prisma.subscription.create({
    data: {
      tenantId: freestoreTenant.id,
      planId: freePlan.id,
      status: 'active',
      endDate: null, // Free plan never expires
      billingCycle: 'monthly',
    },
  });

  console.log('✅ Tenants created');

  // ============================================
  // 5. CREATE CATEGORIES & PRODUCTS
  // ============================================
  console.log('Creating categories and products...');

  // Categories for Zahera
  const electronicsCategory = await prisma.category.create({
    data: {
      tenantId: zaheraTenant.id,
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic gadgets and devices',
    },
  });

  const mobileCategory = await prisma.category.create({
    data: {
      tenantId: zaheraTenant.id,
      name: 'Mobile Phones',
      slug: 'mobile-phones',
      description: 'Latest smartphones',
      parentId: electronicsCategory.id,
    },
  });

  // Products for Zahera
  const products = [
    {
      name: 'iPhone 15 Pro Max',
      sku: 'IPHONE-15-PRO-MAX',
      serialNumber: 'IP15PM001',
      description: 'Latest flagship iPhone with titanium design',
      price: 15999900, // ₹159,999
      slug: 'iphone-15-pro-max',
      metaTitle: 'iPhone 15 Pro Max - Buy Online | Zahera Electronics',
      metaDescription: 'Get the latest iPhone 15 Pro Max with titanium design, A17 Pro chip, and advanced camera system.',
      keywords: ['iphone', 'apple', 'smartphone', 'flagship'],
      isActive: true,
    },
    {
      name: 'Samsung Galaxy S24 Ultra',
      sku: 'SAMSUNG-S24-ULTRA',
      serialNumber: 'SGS24U001',
      description: 'Premium Samsung flagship with S Pen',
      price: 13999900, // ₹139,999
      slug: 'samsung-galaxy-s24-ultra',
      metaTitle: 'Samsung Galaxy S24 Ultra - Best Price | Zahera',
      metaDescription: 'Buy Samsung Galaxy S24 Ultra with S Pen, 200MP camera, and powerful performance.',
      keywords: ['samsung', 'galaxy', 'android', 's24'],
      isActive: true,
    },
    {
      name: 'OnePlus 12',
      sku: 'ONEPLUS-12',
      serialNumber: 'OP12001',
      description: 'Flagship killer with Snapdragon 8 Gen 3',
      price: 6999900, // ₹69,999
      slug: 'oneplus-12',
      metaTitle: 'OnePlus 12 - Flagship Performance | Zahera Electronics',
      metaDescription: 'OnePlus 12 with Snapdragon 8 Gen 3, 120Hz display, and fast charging.',
      keywords: ['oneplus', 'flagship', 'android', 'snapdragon'],
      isActive: true,
    },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: {
        ...product,
        tenantId: zaheraTenant.id,
        categoryId: mobileCategory.id,
      },
    });
  }

  console.log('✅ Products created for Zahera');

  // ============================================
  // 6. CREATE SAMPLE LEADS
  // ============================================
  console.log('Creating sample leads...');

  await prisma.lead.createMany({
    data: [
      {
        tenantId: zaheraTenant.id,
        name: 'Rahul Kumar',
        email: 'rahul@example.com',
        phone: '+919876001111',
        message: 'Interested in iPhone 15 Pro Max',
        status: 'new',
        isHiddenDueToExpiry: false,
      },
      {
        tenantId: zaheraTenant.id,
        name: 'Priya Sharma',
        email: 'priya@example.com',
        phone: '+919876002222',
        message: 'Looking for Samsung Galaxy S24',
        status: 'contacted',
        isHiddenDueToExpiry: false,
      },
      {
        tenantId: techmartTenant.id,
        name: 'Amit Patel',
        email: 'amit@example.com',
        phone: '+919876003333',
        message: 'Need bulk order quote',
        status: 'new',
        isHiddenDueToExpiry: false,
      },
    ],
  });

  console.log('✅ Leads created');

  // ============================================
  // 7. CREATE PRODUCT VIEWS (Analytics)
  // ============================================
  console.log('Creating sample product views for analytics...');

  const zaheraProducts = await prisma.product.findMany({
    where: { tenantId: zaheraTenant.id },
  });

  // Create some random views
  for (const product of zaheraProducts) {
    const viewCount = Math.floor(Math.random() * 50) + 10;
    for (let i = 0; i < viewCount; i++) {
      await prisma.productView.create({
        data: {
          tenantId: zaheraTenant.id,
          productId: product.id,
          ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
          viewedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  console.log('✅ Product views created');

  console.log('\n🎉 Database seeding completed!\n');
  console.log('='.repeat(50));
  console.log('LOGIN CREDENTIALS:');
  console.log('='.repeat(50));
  console.log('\nSuper Admin:');
  console.log('  Email: admin@autoxcommerce.com');
  console.log('  Password: Admin@123');
  console.log('\nTenant - Zahera (Professional Plan):');
  console.log('  Email: admin@zahera.com');
  console.log('  Password: Zahera@123');
  console.log('  Subdomain: zahera.autoXcommerce.com');
  console.log('\nTenant - TechMart (Basic Plan - Trial):');
  console.log('  Email: admin@techmart.com');
  console.log('  Password: Techmart@123');
  console.log('  Subdomain: techmart.autoXcommerce.com');
  console.log('\nTenant - FreeStore (Free Plan):');
  console.log('  Email: admin@freestore.com');
  console.log('  Password: Freestore@123');
  console.log('  Subdomain: freestore.autoXcommerce.com');
  console.log('='.repeat(50));
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
