import bcrypt from 'bcryptjs';
import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

const governorates = [
  ['CAIRO', 'القاهرة', 'Cairo'],
  ['GIZA', 'الجيزة', 'Giza'],
  ['ALEX', 'الإسكندرية', 'Alexandria'],
  ['SHARQIA', 'الشرقية', 'Sharqia'],
  ['GHARBIA', 'الغربية', 'Gharbia'],
  ['DAKAHLIA', 'الدقهلية', 'Dakahlia'],
  ['BENI_SUEF', 'بني سويف', 'Beni Suef'],
  ['ASSIUT', 'أسيوط', 'Assiut'],
] as const;

const practiceAreas = [
  ['قانون تجاري', 'Commercial Law'],
  ['قانون جنائي', 'Criminal Law'],
  ['قانون مدني', 'Civil Law'],
  ['عقود', 'Contracts'],
  ['تحكيم دولي', 'International Arbitration'],
  ['ملكية فكرية', 'Intellectual Property'],
  ['عقارات وتشييد', 'Real Estate & Construction'],
  ['بنوك ومؤسسات مالية', 'Banking & Finance'],
  ['عمل وعمال', 'Labor & Employment'],
  ['أسرة وميراث', 'Family & Inheritance'],
] as const;

const plans = [
  { name: 'المجاني', nameEn: 'Free', order: 1, entitlements: { ACTIVE_OPPORTUNITIES_LIMIT: '1', TEAM_MEMBERS_LIMIT: '1', CANDIDATE_DATABASE: 'false', FEATURED_LISTINGS: '0' } },
  { name: 'الأساسي', nameEn: 'Basic', order: 2, entitlements: { ACTIVE_OPPORTUNITIES_LIMIT: '3', TEAM_MEMBERS_LIMIT: '3', CANDIDATE_DATABASE: 'false', FEATURED_LISTINGS: '0' } },
  { name: 'الاحترافي', nameEn: 'Professional', order: 3, entitlements: { ACTIVE_OPPORTUNITIES_LIMIT: '5', TEAM_MEMBERS_LIMIT: '10', CANDIDATE_DATABASE: 'true', FEATURED_LISTINGS: '2' } },
  { name: 'المؤسسي', nameEn: 'Enterprise', order: 4, entitlements: { ACTIVE_OPPORTUNITIES_LIMIT: 'unlimited', TEAM_MEMBERS_LIMIT: '50', CANDIDATE_DATABASE: 'true', FEATURED_LISTINGS: '10' } },
] as const;

async function seedGovernorates(): Promise<void> {
  for (const [index, [code, name, nameEn]] of governorates.entries()) {
    await prisma.governorate.upsert({
      where: { code },
      update: { name, nameEn, order: index + 1, isActive: true },
      create: { code, name, nameEn, order: index + 1, isActive: true },
    });
  }
}

async function seedCities(): Promise<void> {
  const cityData = [
    ['CAIRO', 'مدينة نصر', 'Nasr City'], ['CAIRO', 'المعادي', 'Maadi'], ['CAIRO', 'وسط البلد', 'Downtown'], ['CAIRO', 'مصر الجديدة', 'Heliopolis'], ['CAIRO', 'التجمع الخامس', 'New Cairo'],
    ['GIZA', 'الدقي', 'Dokki'], ['GIZA', 'المهندسين', 'Mohandessin'], ['GIZA', 'الشيخ زايد', 'Sheikh Zayed'], ['GIZA', '6 أكتوبر', '6th of October'],
    ['ALEX', 'سموحة', 'Smouha'], ['ALEX', 'سيدي جابر', 'Sidi Gaber'], ['ALEX', 'محرم بك', 'Moharam Bek'],
    ['SHARQIA', 'الزقازيق', 'Zagazig'], ['GHARBIA', 'طنطا', 'Tanta'], ['DAKAHLIA', 'المنصورة', 'Mansoura'],
    ['BENI_SUEF', 'بني سويف', 'Beni Suef'], ['ASSIUT', 'أسيوط', 'Assiut'],
  ] as const;
  for (const [index, [governorateCode, name, nameEn]] of cityData.entries()) {
    const governorate = await prisma.governorate.findUnique({ where: { code: governorateCode }, select: { id: true } });
    if (!governorate) continue;
    const existing = await prisma.city.findFirst({ where: { governorateId: governorate.id, nameEn } });
    if (existing) await prisma.city.update({ where: { id: existing.id }, data: { name, order: index + 1, isActive: true } });
    else await prisma.city.create({ data: { governorateId: governorate.id, name, nameEn, order: index + 1, isActive: true } });
  }
}

async function seedReferenceData(): Promise<void> {
  for (const [index, [name, nameEn]] of practiceAreas.entries()) {
    const existing = await prisma.practiceArea.findFirst({ where: { nameEn } });
    if (existing) {
      await prisma.practiceArea.update({ where: { id: existing.id }, data: { name, order: index + 1, isActive: true } });
    } else {
      await prisma.practiceArea.create({ data: { name, nameEn, order: index + 1, isActive: true } });
    }
  }

  for (const [name, nameEn, code] of [
    ['العربية', 'Arabic', 'ar'],
    ['الإنجليزية', 'English', 'en'],
    ['الفرنسية', 'French', 'fr'],
  ] as const) {
    await prisma.language.upsert({
      where: { code },
      update: { name, nameEn, isActive: true },
      create: { name, nameEn, code, isActive: true },
    });
  }
}

async function seedSkills(): Promise<void> {
  const skillData = [
    ['صياغة العقود', 'Contract Drafting', 'Contracts'],
    ['البحث القانوني', 'Legal Research', null],
    ['كتابة المذكرات', 'Legal Memo Writing', null],
    ['المرافعات', 'Litigation', 'Criminal Law'],
    ['التحكيم', 'Arbitration', 'International Arbitration'],
    ['التفاوض', 'Negotiation', null],
    ['تغطية الجلسات', 'Court Coverage', null],
    ['الترجمة القانونية', 'Legal Translation', null],
  ] as const;
  for (const [index, [name, nameEn, areaNameEn]] of skillData.entries()) {
    const area = areaNameEn ? await prisma.practiceArea.findFirst({ where: { nameEn: areaNameEn }, select: { id: true } }) : null;
    const existing = await prisma.skill.findFirst({ where: { nameEn } });
    if (existing) await prisma.skill.update({ where: { id: existing.id }, data: { name, order: index + 1, isActive: true, practiceAreaId: area?.id ?? null } });
    else await prisma.skill.create({ data: { name, nameEn, order: index + 1, isActive: true, practiceAreaId: area?.id ?? null } });
  }
}

async function seedPlans(): Promise<void> {
  for (const planData of plans) {
    const existing = await prisma.plan.findFirst({ where: { nameEn: planData.nameEn } });
    const plan = existing
      ? await prisma.plan.update({ where: { id: existing.id }, data: { name: planData.name, order: planData.order, isActive: true } })
      : await prisma.plan.create({ data: { name: planData.name, nameEn: planData.nameEn, order: planData.order, isActive: true } });

    for (const [key, value] of Object.entries(planData.entitlements)) {
      await prisma.planEntitlement.upsert({
        where: { planId_key: { planId: plan.id, key } },
        update: { value },
        create: { planId: plan.id, key, value },
      });
    }
  }
}

async function seedPlatformSettings(): Promise<void> {
  const requireEmailVerification = process.env.REQUIRE_EMAIL_VERIFICATION === 'true' && Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_FROM);
  const settings = [
    ['PLATFORM_MODE', 'LIVE', 'Current platform mode', 'GENERAL'],
    ['MAINTENANCE_MESSAGE', '', 'Maintenance mode message', 'GENERAL'],
    ['ENABLE_REGISTRATION', 'true', 'Allow new registrations', 'GENERAL'],
    ['REQUIRE_EMAIL_VERIFICATION', String(requireEmailVerification), 'Require email verification', 'SECURITY'],
  ] as const;
  for (const [key, value, description, category] of settings) {
    await prisma.platformSetting.upsert({
      where: { key },
      update: { value, description, category },
      create: { key, value, description, category },
    });
  }
  await prisma.featureFlag.upsert({
    where: { key: 'BETA_ACCESS' },
    update: { name: 'Closed beta access', isEnabled: false },
    create: {
      key: 'BETA_ACCESS',
      name: 'Closed beta access',
      description: 'Restricts closed-beta access to configured roles and users',
      isEnabled: false,
      allowedRoles: '[]',
      allowedUserIds: '[]',
    },
  });
}

async function backfillFreeSubscriptions(): Promise<void> {
  const freePlan = await prisma.plan.findFirst({ where: { nameEn: 'Free', isActive: true }, select: { id: true } });
  if (!freePlan) throw new Error('Free plan was not seeded');
  const offices = await prisma.office.findMany({ where: { subscription: null, deletedAt: null }, select: { id: true } });
  for (const office of offices) {
    await prisma.subscription.create({ data: { officeId: office.id, planId: freePlan.id, status: 'ACTIVE', startDate: new Date() } });
  }
}

async function seedOptionalAdmin(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn('Skipping admin seed: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create/update it.');
    return;
  }
  if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('SEED_ADMIN_PASSWORD must contain at least 12 characters and at most 72 UTF-8 bytes');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      status: 'ACTIVE',
      isActive: true,
      emailVerified: true,
      deletedAt: null,
    },
    create: {
      email,
      passwordHash,
      name: 'مدير النظام',
      nameEn: 'System Administrator',
      role: UserRole.SUPER_ADMIN,
      status: 'ACTIVE',
      isActive: true,
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });
}

async function main(): Promise<void> {
  console.log('Starting safe, idempotent seed...');
  await seedGovernorates();
  await seedCities();
  await seedReferenceData();
  await seedSkills();
  await seedPlans();
  await backfillFreeSubscriptions();
  await seedPlatformSettings();
  await seedOptionalAdmin();
  console.log('Seed completed.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
