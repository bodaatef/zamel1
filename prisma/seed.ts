import { PrismaClient } from "@prisma/client";
import { UserRole, UserStatus, BarDegree, BarSection, OpportunityType, OpportunityStatus, ApplicationStatus, VerificationStatus, SubscriptionPlan, SubscriptionStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.contactReveal.deleteMany();
  await prisma.contactRequest.deleteMany();
  await prisma.savedOpportunity.deleteMany();
  await prisma.application.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.officeMember.deleteMany();
  await prisma.officeBranch.deleteMany();
  await prisma.officeProfile.deleteMany();
  await prisma.lawyerBarRecord.deleteMany();
  await prisma.lawyerProfile.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.report.deleteMany();
  await prisma.user.deleteMany();
  await prisma.court.deleteMany();
  await prisma.city.deleteMany();
  await prisma.practiceArea.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.language.deleteMany();
  await prisma.governorate.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.platformSetting.deleteMany();
  await prisma.waitlistEntry.deleteMany();

  console.log("🗑️ Cleaned existing data");

  // ==================== REFERENCE DATA ====================

  // Governorates
  const governorates = await Promise.all([
    prisma.governorate.create({ data: { name: "القاهرة", nameEn: "Cairo", code: "CAIRO", order: 1 } }),
    prisma.governorate.create({ data: { name: "الجيزة", nameEn: "Giza", code: "GIZA", order: 2 } }),
    prisma.governorate.create({ data: { name: "الإسكندرية", nameEn: "Alexandria", code: "ALEX", order: 3 } }),
    prisma.governorate.create({ data: { name: "طنطا", nameEn: "Tanta", code: "TANTA", order: 4 } }),
    prisma.governorate.create({ data: { name: "المنصورة", nameEn: "Mansoura", code: "MANS", order: 5 } }),
    prisma.governorate.create({ data: { name: "Zagazig", nameEn: "Zagazig", code: "ZAGA", order: 6 } }),
    prisma.governorate.create({ data: { name: "بني سويف", nameEn: "Beni Suef", code: "BENI", order: 7 } }),
    prisma.governorate.create({ data: { name: "أسيوط", nameEn: "Assiut", code: "ASSI", order: 8 } }),
  ]);

  // Cities
  const cairoId = governorates[0].id;
  const gizaId = governorates[1].id;
  const alexId = governorates[2].id;

  await Promise.all([
    // Cairo cities
    prisma.city.create({ data: { governorateId: cairoId, name: "مدينة نصر", nameEn: "Nasr City", order: 1 } }),
    prisma.city.create({ data: { governorateId: cairoId, name: "المعادي", nameEn: "Maadi", order: 2 } }),
    prisma.city.create({ data: { governorateId: cairoId, name: "الزمالك", nameEn: "Zamalek", order: 3 } }),
    prisma.city.create({ data: { governorateId: cairoId, name: "وسط البلد", nameEn: "Downtown", order: 4 } }),
    prisma.city.create({ data: { governorateId: cairoId, name: "التجمع الخامس", nameEn: "New Cairo 5", order: 5 } }),
    prisma.city.create({ data: { governorateId: cairoId, name: "الهوكس", nameEn: "Heliopolis", order: 6 } }),
    // Giza cities
    prisma.city.create({ data: { governorateId: gizaId, name: "الدقي", nameEn: "Dokki", order: 1 } }),
    prisma.city.create({ data: { governorateId: gizaId, name: "الجيزة", nameEn: "Giza", order: 2 } }),
    prisma.city.create({ data: { governorateId: gizaId, name: "6 أكتوبر", nameEn: "6th October", order: 3 } }),
    prisma.city.create({ data: { governorateId: gizaId, name: "العاصمة الإدارية", nameEn: "NAC", order: 4 } }),
    // Alexandria cities
    prisma.city.create({ data: { governorateId: alexId, name: "سموحة", nameEn: "Smouha", order: 1 } }),
    prisma.city.create({ data: { governorateId: alexId, name: "محرم بك", nameEn: "Moharam Bek", order: 2 } }),
    prisma.city.create({ data: { governorateId: alexId, name: "الإسكندرية الجديدة", nameEn: "New Alexandria", order: 3 } }),
  ]);

  // Practice Areas
  const practiceAreas = await Promise.all([
    prisma.practiceArea.create({ data: { name: "قانون تجاري", nameEn: "Commercial Law", icon: "💼", order: 1 } }),
    prisma.practiceArea.create({ data: { name: "قانون جنائي", nameEn: "Criminal Law", icon: "⚖️", order: 2 } }),
    prisma.practiceArea.create({ data: { name: "قانون مدني", nameEn: "Civil Law", icon: "📋", order: 3 } }),
    prisma.practiceArea.create({ data: { name: "عقود", nameEn: "Contracts", icon: "📝", order: 4 } }),
    prisma.practiceArea.create({ data: { name: "تحكيم دولي", nameEn: "International Arbitration", icon: "🌍", order: 5 } }),
    prisma.practiceArea.create({ data: { name: "ملكية فكرية", nameEn: "Intellectual Property", icon: "💡", order: 6 } }),
    prisma.practiceArea.create({ data: { name: "عقارات وتشييد", nameEn: "Real Estate & Construction", icon: "🏗️", order: 7 } }),
    prisma.practiceArea.create({ data: { name: "بنوك ومؤسسات مالية", nameEn: "Banking & Finance", icon: "🏦", order: 8 } }),
    prisma.practiceArea.create({ data: { name: "عمل وعمال", nameEn: "Labor & Employment", icon: "👥", order: 9 } }),
    prisma.practiceArea.create({ data: { name: "أسرة وميراث", nameEn: "Family & Inheritance", icon: "👨‍👩‍👧‍👦", order: 10 } }),
  ]);

  // Skills
  await Promise.all([
    prisma.skill.create({ data: { name: "صياغة العقود", nameEn: "Contract Drafting", practiceAreaId: practiceAreas[3].id, order: 1 } }),
    prisma.skill.create({ data: { name: "المرافعات", nameEn: "Litigation", practiceAreaId: practiceAreas[1].id, order: 2 } }),
    prisma.skill.create({ data: { name: "البحث القانوني", nameEn: "Legal Research", order: 3 } }),
    prisma.skill.create({ data: { name: "التحكيم", nameEn: "Arbitration", practiceAreaId: practiceAreas[4].id, order: 4 } }),
    prisma.skill.create({ data: { name: "التفاوض", nameEn: "Negotiation", order: 5 } }),
    prisma.skill.create({ data: { name: "استشارات قانونية", nameEn: "Legal Consulting", order: 6 } }),
    prisma.skill.create({ data: { name: "تغطية جلسات", nameEn: "Court Coverage", order: 7 } }),
    prisma.skill.create({ data: { name: "إعداد المذكرات", nameEn: "Memo Writing", order: 8 } }),
  ]);

  // Languages
  await Promise.all([
    prisma.language.create({ data: { name: "العربية", nameEn: "Arabic", code: "ar" } }),
    prisma.language.create({ data: { name: "الإنجليزية", nameEn: "English", code: "en" } }),
    prisma.language.create({ data: { name: "الفرنسية", nameEn: "French", code: "fr" } }),
  ]);

  // Courts
  await Promise.all([
    prisma.court.create({ data: { name: "محكمة شمال القاهرة الابتدائية", nameEn: "North Cairo Primary Court", type: "PRIMARY", governorateId: cairoId } }),
    prisma.court.create({ data: { name: "محكمة جنوب القاهرة الابتدائية", nameEn: "South Cairo Primary Court", type: "PRIMARY", governorateId: cairoId } }),
    prisma.court.create({ data: { name: "محكمة استئناف القاهرة", nameEn: "Cairo Court of Appeal", type: "APPEAL", governorateId: cairoId } }),
    prisma.court.create({ data: { name: "محكمة الجيزة الابتدائية", nameEn: "Giza Primary Court", type: "PRIMARY", governorateId: gizaId } }),
    prisma.court.create({ data: { name: "مجلس الدولة", nameEn: "State Council", type: "ADMINISTRATIVE" } }),
    prisma.court.create({ data: { name: "محكمة النقض", nameEn: "Court of Cassation", type: "SUPREME" } }),
  ]);

  // Plans
  const plans = await Promise.all([
    prisma.plan.create({
      data: {
        name: "المجاني",
        nameEn: "Free",
        priceMonthly: 0,
        priceYearly: 0,
        maxActiveOpportunities: 1,
        maxTeamMembers: 1,
        canAccessCandidateDb: false,
        featuredListings: 0,
        prioritySupport: false,
        customBranding: false,
        apiAccess: false,
        order: 1,
      },
    }),
    prisma.plan.create({
      data: {
        name: "الأساسي",
        nameEn: "Basic",
        priceMonthly: 149,
        priceYearly: 1430,
        maxActiveOpportunities: 3,
        maxTeamMembers: 3,
        canAccessCandidateDb: false,
        featuredListings: 0,
        prioritySupport: false,
        customBranding: false,
        apiAccess: false,
        order: 2,
      },
    }),
    prisma.plan.create({
      data: {
        name: "الاحترافي",
        nameEn: "Professional",
        priceMonthly: 299,
        priceYearly: 2870,
        maxActiveOpportunities: 5,
        maxTeamMembers: 10,
        canAccessCandidateDb: true,
        featuredListings: 2,
        prioritySupport: true,
        customBranding: false,
        apiAccess: false,
        order: 3,
      },
    }),
    prisma.plan.create({
      data: {
        name: "المؤسسي",
        nameEn: "Enterprise",
        priceMonthly: 799,
        priceYearly: 7670,
        maxActiveOpportunities: 999,
        maxTeamMembers: 50,
        canAccessCandidateDb: true,
        featuredListings: 10,
        prioritySupport: true,
        customBranding: true,
        apiAccess: true,
        order: 4,
      },
    }),
  ]);

  // Platform Settings
  await Promise.all([
    prisma.platformSetting.create({ data: { key: "PLATFORM_MODE", value: "LIVE", description: "Current platform mode", category: "GENERAL" } }),
    prisma.platformSetting.create({ data: { key: "MAINTENANCE_MESSAGE", value: "", description: "Maintenance mode message", category: "GENERAL" } }),
    prisma.platformSetting.create({ data: { key: "ENABLE_REGISTRATION", value: "true", description: "Allow new registrations", category: "GENERAL" } }),
    prisma.platformSetting.create({ data: { key: "REQUIRE_EMAIL_VERIFICATION", value: "true", description: "Require email verification", category: "SECURITY" } }),
  ]);

  console.log("✅ Created reference data");

  // ==================== USERS & PROFILES ====================

  // Super Admin
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@zameel.legal",
      passwordHash: "$2a$12$dummy_hash_for_demo",
      name: "مدير النظام",
      nameEn: "System Admin",
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    },
  });

  // Office Owners (3 offices)
  const officeOwners: any[] = [];
  const officeProfiles: any[] = [];

  for (let i = 0; i < 3; i++) {
    const user = await prisma.user.create({
      data: {
        email: `office${i + 1}@example.com`,
        passwordHash: "$2a$12$dummy_hash_for_demo",
        name: [`مكتب الأفاق القانوني`, `شركة المستقبل القانوني`, `المجموعة القانونية المتحدة`][i],
        nameEn: [`Al-Afaq Legal Firm`, `Future Legal Co.`, `United Legal Group`][i],
        role: UserRole.OFFICE_OWNER,
        status: UserStatus.ACTIVE,
        emailVerified: true,
      },
    });
    officeOwners.push(user);

    const profile = await prisma.officeProfile.create({
      data: {
        userId: user.id,
        name: user.name!,
        nameEn: user.nameEn || "",
        slug: `office-${i + 1}`,
        description: [
          "مكتب متخصص في القانون التجاري والأعمال منذ عام 2005. نخدم أكثر من 200 عميل.",
          "شركة قانونية رائدة في مجال التحكيم الدولي والاستثمارات.",
          "مجموعة متكاملة تقدم حلولاً قانونية شاملة للأفراد والشركات."
        ][i],
        foundedYear: [2005, 2010, 2015][i],
        size: ["MEDIUM", "LARGE", "SMALL"][i],
        email: user.email,
        phone: `010${10000000 + i * 1111111}`,
        websiteUrl: `https://office${i + 1}.com`,
        governorateId: [cairoId, gizaId, alexId][i],
        address: [
          "شارع عباس العقاد، مدينة نصر، القاهرة",
          "شارع جامعة العربية، الدقي، الجيزة",
          "محور سيد جابر، سموحة، الإسكندرية"
        ][i],
        verificationStatus: VerificationStatus.VERIFIED,
        verifiedAt: new Date(),
        opportunityCount: [5, 8, 3][i],
        hireCount: [15, 25, 8][i],
        averageRating: [4.8, 4.6, 4.9][i],
      },
    });
    officeProfiles.push(profile);

    // Create subscription for each office
    await prisma.subscription.create({
      data: {
        userId: user.id,
        planId: plans[i === 0 ? 2 : (i === 1 ? 1 : 0)].id, // Professional, Basic, Free
        status: SubscriptionStatus.ACTIVE,
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 330 * 24 * 60 * 60 * 1000),
        autoRenew: true,
      },
    });
  }

  // Lawyers (20 lawyers)
  const lawyerUsers: any[] = [];
  const lawyerProfiles: any[] = [];

  const firstNames = ["أحمد", "محمد", "خالد", "عمر", "حسن", "سعيد", "محمود", "علي", "حسين", "إبراهيم"];
  const lastNames = ["محمد", "أحمد", "عبدالله", "حسن", "علي", "إبراهيم", "حسين", "سعيد", "خالد", "محمود"];

  for (let i = 0; i < 20; i++) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[i % lastNames.length];
    
    const user = await prisma.user.create({
      data: {
        email: `lawyer${i + 1}@example.com`,
        passwordHash: "$2a$12$dummy_hash_for_demo",
        name: `${firstName} ${lastName}`,
        nameEn: `${firstName} ${lastName}`,
        role: i < 15 ? UserRole.REGISTERED_LAWYER : (i < 18 ? UserRole.LAW_STUDENT : UserRole.TRAINEE_LAWYER),
        status: UserStatus.ACTIVE,
        emailVerified: true,
        avatarUrl: null,
      },
    });
    lawyerUsers.push(user);

    const barDegrees = [BarDegree.MUBAZI, BarDegree.QABIL, BarDegree.NAZIH, BarDegree.MUNTAKHAB];
    const profile = await prisma.lawyerProfile.create({
      data: {
        userId: user.id,
        firstName,
        lastName,
        firstNameEn: firstName,
        lastNameEn: lastName,
        gender: i % 3 === 0 ? "FEMALE" : "MALE",
        nationality: "مصري",
        barNumber: `${100000 + i}`,
        barDegree: i < 10 ? barDegrees[i % 4] : null,
        barSection: BarSection.CAIRO,
        barRegistrationDate: new Date(2020 - i, 1, 1),
        verificationStatus: i < 12 ? VerificationStatus.VERIFIED : (i < 16 ? VerificationStatus.PENDING : VerificationStatus.NOT_SUBMITTED),
        verifiedAt: i < 12 ? new Date() : null,
        governorateId: [cairoId, gizaId, alexId][i % 3],
        address: [
          "مدينة نصر، القاهرة",
          "الدقي، الجيزة",
          "سموحة، الإسكندرية"
        ][i % 3],
        canRelocate: i % 3 === 0,
        yearsOfExperience: Math.floor(i / 2),
        bio: `محامي ${["متخصص في القانون التجاري", "خبير في التحكيم الدولي", "متخصص في القانون الجنائي", "محامي في مجال العقود"][i % 4]} بخبرة ${Math.floor(i / 2)} سنوات.`,
        expectedSalaryMin: 5000 + i * 500,
        expectedSalaryMax: 10000 + i * 1000,
        isAvailable: i % 4 !== 0,
        profileViews: Math.floor(Math.random() * 500),
        savedCount: Math.floor(Math.random() * 30),
        applicationCount: Math.floor(Math.random() * 20),
      },
    });
    lawyerProfiles.push(profile);

    // Create bar record for verified lawyers
    if (i < 12) {
      await prisma.lawyerBarRecord.create({
        data: {
          lawyerProfileId: profile.id,
          barDegree: barDegrees[i % 4]!,
          barNumber: `${100000 + i}`,
          barSection: BarSection.CAIRO,
          registrationDate: new Date(2020 - i, 1, 1),
          verified: true,
          verifiedAt: new Date(),
        },
      });
    }
  }

  console.log(`✅ Created ${officeProfiles.length} offices and ${lawyerProfiles.length} lawyers`);

  // ==================== OPPORTUNITIES ====================

  const opportunityTitles = [
    "محامي متدرب - قسم العقود التجارية",
    "تغطية جلسات - محاكم الجيزة الابتدائية",
    "تدريب صيفي لطلاب الحقوق",
    "محامي قسم التحكيم الدولي",
    "باحث قانوني - بدوام جزئي",
    "صائغ عقود - عقارات وتشييد",
    "محامي ملكية فكرية",
    "استشاري قانوني - بنوك ومؤسسات مالية",
    "محامي قسم العمل والعمال",
    "مساعد قانوني - إدارة الشركات",
    "محامي أسرة وميراث",
    "مترجم قانوني - عربي/إنجليزي/فرنسي",
    "تغطية جلسات - محاكم الاستئناف",
    "محامي جنائي - قضايا مخدرات",
    "باحث قانوني - مجال البيئة",
  ];

  const opportunityTypes = [
    OpportunityType.FULL_TIME_JOB,
    OpportunityType.COURT_COVERAGE,
    OpportunityType.INTERNSHIP,
    OpportunityType.FULL_TIME_JOB,
    OpportunityType.PART_TIME_JOB,
    OpportunityType.FULL_TIME_JOB,
    OpportunityType.FULL_TIME_JOB,
    OpportunityType.CONSULTING,
    OpportunityType.FULL_TIME_JOB,
    OpportunityType.FULL_TIME_JOB,
    OpportunityType.FULL_TIME_JOB,
    OpportunityType.PART_TIME_JOB,
    OpportunityType.COURT_COVERAGE,
    OpportunityType.FULL_TIME_JOB,
    OpportunityType.RESEARCH,
  ];

  const opportunities: any[] = [];

  for (let i = 0; i < 15; i++) {
    const opp = await prisma.opportunity.create({
      data: {
        officeProfileId: officeProfiles[i % 3].id,
        title: opportunityTitles[i],
        description: `نبحث عن ${opportunityTitles[i].split("-")[0]} للانضمام لفريقنا المتخصص. ستكون مسؤولًا عن مهام متنوعة تتعلق بمجال التخصص.`,
        requirements: `- خريج كلية الحقوق\n- خبرة سابقة في المجال\n- إجادة اللغة العربية\n- مهارات تواصل ممتازة`,
        benefits: `- راتب تنافسي\n- تأمين اجتماعي\n- بيئة عمل محفزة\n- فرص تطوير مهني`,
        type: opportunityTypes[i],
        status: OpportunityStatus.APPROVED,
        isRemote: i % 5 === 0,
        governorateId: [cairoId, gizaId, alexId][i % 3],
        salaryMin: [8000, 300, 0, 15000, 5000, 12000, 10000, 20000, 7000, 6000, 5500, 4000, 350, 9000, 4500][i],
        salaryMax: [12000, 500, 0, 25000, 8000, 18000, 15000, 35000, 11000, 9000, 8500, 7000, 600, 14000, 7000][i],
        salaryType: i === 1 ? "PER_SESSION" : i === 2 ? "NONE" : "MONTHLY",
        isSalaryNegotiable: i % 3 !== 0,
        applicationDeadline: new Date(Date.now() + (15 + i * 5) * 24 * 60 * 60 * 1000),
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        workingHours: i === 4 ? "مرن" : "9 صباحاً - 5 مساءً",
        applicationCount: Math.floor(Math.random() * 30) + 5,
        viewsCount: Math.floor(Math.random() * 200) + 50,
        savesCount: Math.floor(Math.random() * 40),
        featuredUntil: i < 5 ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null,
        promoted: i < 3,
        reviewedBy: adminUser.id,
        reviewedAt: new Date(),
      },
    });
    opportunities.push(opp);
  }

  console.log(`✅ Created ${opportunities.length} opportunities`);

  // ==================== APPLICATIONS ====================

  let applicationId = 1;
  for (let oppIdx = 0; oppIdx < Math.min(opportunities.length, 10); oppIdx++) {
    const numApplications = Math.floor(Math.random() * 8) + 3;
    for (let appIdx = 0; appIdx < numApplications; appIdx++) {
      const lawyerIdx = (oppIdx + appIdx) % lawyerProfiles.length;
      
      try {
        await prisma.application.create({
          data: {
            id: `app-${applicationId++}`,
            opportunityId: opportunities[oppIdx].id,
            lawyerProfileId: lawyerProfiles[lawyerIdx].id,
            userId: lawyerUsers[lawyerIdx].id,
            status: [
              ApplicationStatus.SUBMITTED,
              ApplicationStatus.VIEWED,
              ApplicationStatus.SHORTLISTED,
              ApplicationStatus.CONTACT_REQUESTED,
              ApplicationStatus.HIRED,
            ][appIdx % 5],
            coverLetter: appIdx % 3 === 0 
              ? "أنا شغوف بهذه الفرصة وأعتقد أن مهارتي وخبرتي تجعلني المرشح المثالي." 
              : null,
            expectedSalary: lawyerProfiles[lawyerIdx].expectedSalaryMin,
            canStartImmediately: appIdx % 2 === 0,
            reviewedAt: appIdx > 0 ? new Date() : null,
          },
        });
      } catch (e) {
        // Skip duplicate applications
      }
    }
  }

  console.log("✅ Created applications");

  // ==================== NOTIFICATIONS ====================

  for (let i = 0; i < 20; i++) {
    const user = [...lawyerUsers, ...officeOwners][i % (lawyerUsers.length + officeOwners.length)];
    
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: [
          "APPLICATION_UPDATE",
          "NEW_OPPORTUNITY",
          "CONTACT_REQUEST",
          "VERIFICATION_STATUS",
        ][i % 4] as any,
        title: [
          "تمت مشاهدة طلبك",
          "فرصة جديدة مطابقة",
          "طلب تواصل جديد",
          "تم التحقق من حسابك",
        ][i % 4],
        body: [
          "قام مكتب ما بمراجعة طلبك على وظيفة محامي متدرب.",
          "فرصة جديدة في مجال التحكيم الدولي قد تناسب مهاراتك.",
          "مكتب الأفاق أرسل طلب تواصل إليك.",
          "تهانينا! تم التحقق من كارنيه نقابتك بنجاح.",
        ][i % 4],
        isRead: i > 10,
      },
    });
  }

  console.log("✅ Created notifications");

  // ==================== WAITLIST ENTRIES ====================

  for (let i = 0; i < 10; i++) {
    await prisma.waitlistEntry.create({
      data: {
        email: `waitlist${i + 1}@example.com`,
        name: `مستخدم ${i + 1}`,
        userType: i % 2 === 0 ? "LAWYER" : "OFFICE",
        referralSource: ["Google", "Facebook", "Twitter", "Friend"][i % 4],
      },
    });
  }

  console.log("✅ Created waitlist entries");

  // ==================== AUDIT LOGS ====================

  for (let i = 0; i < 15; i++) {
    await prisma.auditLog.create({
      data: {
        userId: i < 5 ? adminUser.id : lawyerUsers[i % lawyerUsers.length].id,
        action: ["CREATE", "UPDATE", "LOGIN", "VERIFY", "DELETE"][i % 5],
        entityType: ["USER", "OPPORTUNITY", "APPLICATION", "PROFILE", "SETTINGS"][i % 5],
        metadata: JSON.stringify({ source: "seed_data" }),
      },
    });
  }

  console.log("✅ Created audit logs");

  console.log("\n🎉 Seed completed successfully!");
  console.log(`
  📊 Summary:
  - ${governorates.length} Governorates
  - ${practiceAreas.length} Practice Areas
  - 3 Offices
  - 20 Lawyers
  - 15 Opportunities
  - Multiple Applications & Notifications
  
  🔑 Test Accounts:
  - Admin: admin@zameel.legal
  - Office 1: office1@example.com
  - Lawyer 1: lawyer1@example.com
  `);
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
