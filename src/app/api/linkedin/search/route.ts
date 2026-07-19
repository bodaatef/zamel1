/**
 * LinkedIn Search API
 * واجهة البحث عن المحامين عبر LinkedIn (API حقيقي)
 */

import { NextRequest, NextResponse } from 'next/server';
import { sanitizeInput, detectSuspiciousActivity, anonymizeIP } from '@/lib/auth/security';
import { checkAPIRateLimit, getRateLimitHeaders } from '@/lib/auth/rate-limit';
import { 
  searchLawyersOnLinkedIn,
  verifyLinkedInProfile,
  getEgyptianGovernorates,
  getLegalSpecialties,
  getLinkedInAuthUrl,
  LINKEDIN_CONFIG
} from '@/lib/linkedin/api';
import { db } from '@/lib/db';

// Mock data for fallback when API is not available
const linkedinLawyersDB = [
  {
    id: 'li-1',
    name: 'أحمد محمود عبد العليم',
    nameEn: 'Ahmed Mahmoud Abdel Aleem',
    title: 'Senior Corporate Lawyer | Partner at Abdel Aleem & Partners',
    company: 'مكتب عبد العليم وشركاه للمحاماة',
    location: 'القاهرة، مصر',
    governorate: 'cairo',
    profileUrl: 'https://linkedin.com/in/ahmed-abd-aleem',
    about: 'محامي بخبرة 15+ عاماً في القانون التجاري والشركات. متخصص في عمليات الاندماج والاستحواذ.',
    experience: [
      { title: 'Senior Partner', company: 'عبد العليم وشركاه', duration: '2015 - الآن' },
      { title: 'Legal Consultant', company: 'Baker McKenzie Cairo', duration: '2010 - 2015' },
    ],
    education: [
      { school: 'جامعة القاهرة', degree: 'LLB', field: 'قانون' },
      { school: 'Harvard Law School', degree: 'LLM', field: 'Corporate Law' },
    ],
    skills: ['Corporate Law', 'M&A', 'Contract Drafting', 'Legal Consulting'],
    certifications: ['Bar Association Member', 'International Arbitration Certificate'],
    languages: ['العربية', 'English', 'Français'],
    specialty: ['commercial-lawyer', 'corporate-lawyer'],
    followerCount: 2500,
    isActive: true,
  },
  {
    id: 'li-2',
    name: 'سارة حسن إبراهيم',
    nameEn: 'Sara Hassan Ibrahim',
    title: 'Family Law Attorney | Mediator Certified',
    company: 'Ibrahim Family Law Consultancy',
    location: 'الجيزة، مصر',
    governorate: 'giza',
    profileUrl: 'https://linkedin.com/in/sara-ibrahim-family-law',
    about: 'محامية متخصصة في قوانين الأسرة والأحوال الشخصية. وسيطة معتمدة.',
    experience: [
      { title: 'Founder & Lead Attorney', company: 'Ibrahim Consultancy', duration: '2018 - الآن' },
      { title: 'Family Law Associate', company: 'Al Tamimi & Co.', duration: '2014 - 2018' },
    ],
    education: [
      { school: 'جامعة الإسكندرية', degree: 'LLB', field: 'قانون' },
      { school: 'Cairo University', degree: "Master's", field: 'Family Law' },
    ],
    skills: ['Family Law', 'Mediation', 'Child Custody', 'Divorce Law'],
    certifications: ['Certified Family Mediator', 'Notary Public'],
    languages: ['العربية', 'English', 'Français'],
    specialty: ['family-lawyer'],
    followerCount: 1800,
    isActive: true,
  },
  {
    id: 'li-3',
    name: 'محمد خالد الشريف',
    nameEn: 'Mohamed Khaled Al Sharif',
    title: 'Criminal Defense Lawyer | Former Prosecutor',
    company: 'Al Sharif Criminal Defense Firm',
    location: 'القاهرة، مصر',
    governorate: 'cairo',
    profileUrl: 'https://linkedin.com/in/mohamed-al-sharif-criminal',
    about: 'محامي دفاع جنائي سابق بنيابة عامة. متخصص في القضايا الجنائية المعقدة.',
    experience: [
      { title: 'Managing Partner', company: 'Al Sharif Firm', duration: '2012 - الآن' },
      { title: 'Senior Prosecutor', company: 'النيابة العامة المصرية', duration: '2004 - 2012' },
    ],
    education: [
      { school: 'جامعة عين شمس', degree: 'LLB', field: 'قانون' },
      { school: 'Police Academy', degree: 'Diploma', field: 'Criminal Sciences' },
    ],
    skills: ['Criminal Defense', 'White Collar Crime', 'Investigation', 'Court Litigation'],
    certifications: ['Supreme Court Lawyer', 'Criminal Litigation Specialist'],
    languages: ['العربية', 'English'],
    specialty: ['criminal-defense'],
    followerCount: 3200,
    isActive: true,
  },
];

interface SearchFilters {
  query?: string;
  governorate?: string;
  specialty?: string;
  page?: number;
  limit?: number;
}

/**
 * GET /api/linkedin/search - Search lawyers on LinkedIn (Real API + Fallback)
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // ==================== SECURITY CHECKS ====================
    
    // Get client info
    const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    const userAgent = request.headers.get('user-agent');
    
    // Rate limiting
    const rateLimitKey = `linkedin-search:${clientIP}`;
    const rateLimitResult = checkAPIRateLimit(rateLimitKey);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Too many requests. Please try again later.',
          retryAfter: rateLimitResult.retryAfter,
        },
        { 
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    // Suspicious activity detection
    const activityCheck = detectSuspiciousActivity(userAgent, clientIP, 1, 60000);
    if (activityCheck.riskLevel === 'critical') {
      console.warn(`[LINKEDIN] Critical risk blocked: ${anonymizeIP(clientIP)}`);
      
      return NextResponse.json(
        { success: false, error: 'Request blocked for security reasons' },
        { status: 403 }
      );
    }

    // ==================== PARSE QUERY PARAMETERS ====================
    
    const { searchParams } = new URL(request.url);
    const filters: SearchFilters = {
      query: sanitizeInput(searchParams.get('q') || ''),
      governorate: sanitizeInput(searchParams.get('governorate') || 'all'),
      specialty: sanitizeInput(searchParams.get('specialty') || 'all'),
      page: Math.max(1, parseInt(searchParams.get('page') || '1')),
      limit: Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10'))),
    };

    // Validate pagination (filters.page and filters.limit are guaranteed to have values from above)
    const page = Math.max(1, filters.page || 1)
    const limit = Math.min(50, Math.max(1, filters.limit || 10))

    // Check if we should use real API or mock data
    const useRealAPI = process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET;
    
    let results: any[] = [];
    let source = 'Mock Data (Demo Mode)';
    let totalResults = 0;

    if (useRealAPI) {
      try {
        // Try to use real LinkedIn API
        const apiResults = await searchLawyersOnLinkedIn({
          keywords: filters.query || undefined,
          location: filters.governorate !== 'all' ? filters.governorate : undefined,
          specialty: filters.specialty !== 'all' ? filters.specialty : undefined,
          currentPage: page,
          pageSize: limit
        });

        results = apiResults.profiles.map(profile => ({
          id: profile.id,
          name: `${profile.firstName?.localized?.ar_EG || ''} ${profile.lastName?.localized?.ar_EG || ''}`.trim() || profile.id,
          nameEn: `${profile.firstName?.localized?.en_US || ''} ${profile.lastName?.localized?.en_US || ''}`.trim(),
          title: profile.headline || '',
          company: profile.experience?.[0]?.company?.name || '',
          location: profile.location ? `${profile.location.countryCode}` : '',
          governorate: mapLocationToGovernorate(profile.location?.countryCode),
          profileUrl: `https://www.linkedin.com/in/${profile.id}`,
          about: profile.summary || '',
          experience: profile.experience?.map(exp => ({
            title: exp.title?.text || '',
            company: exp.company?.name || '',
            duration: `${exp.timePeriod?.startDate?.year}${exp.timePeriod?.startDate?.month ? '/' + exp.timePeriod.startDate.month : ''} - ${exp.timePeriod.endDate ? exp.timePeriod.endDate.year : 'الآن'}`
          })) || [],
          education: profile.education?.map(edu => ({
            school: edu.school?.name || '',
            degree: edu.degree?.name || '',
            field: edu.fieldOfStudy?.name || ''
          })) || [],
          skills: profile.skills || [],
          certifications: profile.certifications?.map(cert => cert.name) || [],
          languages: profile.languages?.map(lang => lang.name) || [],
          followerCount: 0, // Not available from basic API
          isActive: true,
        }));

        totalResults = apiResults.total;
        source = 'LinkedIn Official API';

      } catch (apiError) {
        console.error('[LinkedIn] API error, falling back to mock:', apiError);
        results = [];
        source = 'LinkedIn API Error - Using Mock Data';
      }
    }

    // Use mock data as fallback or if no real API configured
    if (results.length === 0) {
      results = [...linkedinLawyersDB];
      
      // Filter by query (name, title, company, skills)
      if (filters.query && filters.query.trim()) {
        const query = filters.query.toLowerCase().trim();
        results = results.filter(lawyer => {
          const searchableText = [
            lawyer.name,
            lawyer.nameEn,
            lawyer.title,
            lawyer.company,
            ...(lawyer.skills || []),
            lawyer.about || '',
          ].join(' ').toLowerCase();
          
          return searchableText.includes(query);
        });
      }

      // Filter by governorate
      if (filters.governorate && filters.governorate !== 'all') {
        results = results.filter(lawyer => 
          lawyer.governorate === filters.governorate ||
          lawyer.location.includes(getGovernorateName(filters.governorate!))
        );
      }

      // Filter by specialty
      if (filters.specialty && filters.specialty !== 'all') {
        results = results.filter(lawyer =>
          lawyer.specialty?.includes(filters.specialty!)
        );
      }

      // Sort by relevance (active users first, then by followers)
      results.sort((a, b) => {
        if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
        return (b.followerCount || 0) - (a.followerCount || 0);
      });
    }

    // Pagination
    totalResults = totalResults || results.length;
    const totalPages = Math.ceil(totalResults / limit);
    const startIndex = (page - 1) * limit;
    const paginatedResults = results.slice(startIndex, startIndex + limit);

    // ==================== RESPONSE ====================
    
    const responseTime = Date.now() - startTime;
    
    const response = NextResponse.json({
      success: true,
      data: {
        lawyers: paginatedResults,
        pagination: {
          currentPage: page,
          totalPages,
          totalResults,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
        filters: {
          query: filters.query,
          governorate: filters.governorate,
          specialty: filters.specialty,
        },
        meta: {
          responseTime: `${responseTime}ms`,
          timestamp: new Date().toISOString(),
          source: source,
          hasRealAPI: !!useRealAPI,
        },
        availableOptions: {
          governorates: getEgyptianGovernorates(),
          specialties: getLegalSpecialties(),
        }
      },
    });

    // Add rate limit headers
    Object.entries(getRateLimitHeaders(checkAPIRateLimit(rateLimitKey))).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    // Security headers
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');

    console.log(`[LINKEDIN] Search completed in ${responseTime}ms - ${totalResults} results (${source})`);

    return response;

  } catch (error) {
    console.error('[LINKEDIN] Search error:', error);
    
    return NextResponse.json(
      { 
        success: false,
        error: 'An error occurred while searching. Please try again.',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/linkedin/import - Import/verify LinkedIn profile (Real Verification)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { linkedinUrl, linkedinId, userId } = body;

    // Validate input
    if (!linkedinUrl && !linkedinId) {
      return NextResponse.json(
        { success: false, error: 'LinkedIn URL or ID is required' },
        { status: 400 }
      );
    }

    // Sanitize input
    const sanitizedUrl = linkedinUrl ? sanitizeInput(linkedinUrl) : null;
    const sanitizedId = linkedinId ? sanitizeInput(linkedinId) : null;

    // Validate LinkedIn URL format
    if (sanitizedUrl && !isValidLinkedInUrl(sanitizedUrl)) {
      return NextResponse.json(
        { success: false, error: 'Invalid LinkedIn URL format' },
        { status: 400 }
      );
    }

    // Perform real verification
    const verification = await verifyLinkedInProfile(
      sanitizedUrl || `https://www.linkedin.com/in/${sanitizedId}`,
      body.claimedData
    );

    // If user is logged in, save the verification result
    if (userId && verification.isValid) {
      try {
        await db.linkedInProfile.upsert({
          where: { linkedinId: sanitizedId || extractProfileId(sanitizedUrl!) || '' },
          update: {
            linkedinVerified: verification.verificationScore >= 70,
            linkedinData: JSON.stringify(verification.profile),
            verifiedAt: new Date(),
            updatedAt: new Date()
          },
          create: {
            userId,
            linkedinId: sanitizedId || extractProfileId(sanitizedUrl!) || '',
            linkedinUrl: sanitizedUrl || `https://www.linkedin.com/in/${sanitizedId}`,
            linkedinVerified: verification.verificationScore >= 70,
            linkedinData: JSON.stringify(verification.profile)
          }
        });
      } catch (dbError) {
        console.error('[LinkedIn] Database error:', dbError);
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        isValid: verification.isValid,
        verificationScore: verification.verificationScore,
        message: verification.message || 'Profile verification completed',
        status: verification.isValid ? 'verified' : 'pending_manual_review',
        ...(verification.profile && { profile: verification.profile })
      },
    });

  } catch (error) {
    console.error('[LINKEDIN] Import error:', error);
    
    return NextResponse.json(
      { success: false, error: 'Failed to import/verify LinkedIn profile' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/linkedin/auth-url - Get LinkedIn OAuth authorization URL
 */
export async function OPTIONS() {
  return NextResponse.json({
    authUrl: getLinkedInAuthUrl(),
    scopes: LINKEDIN_CONFIG.SCOPES.split(' '),
    instructions: [
      '1. Redirect user to authUrl',
      '2. User authenticates with LinkedIn',
      '3. LinkedIn redirects to callback with code',
      '4. Exchange code for access token',
      '5. Use token to fetch profile data'
    ]
  });
}

// Helper functions

function getGovernorateName(code: string): string {
  const names: Record<string, string> = {
    'cairo': 'القاهرة',
    'giza': 'الجيزة',
    'alexandria': 'الإسكندرية',
    'tanta': 'طنطا',
    'ismailia': 'الإسماعيلية',
  };
  return names[code] || code;
}

function mapLocationToGovernorate(countryCode?: string): string {
  // Map country codes to Egyptian governorates
  const mapping: Record<string, string> = {
    'EG': 'cairo', // Default to Cairo for Egypt
  };
  return mapping[countryCode || ''] || 'other';
}

function isValidLinkedInUrl(url: string): boolean {
  const pattern = /^https?:\/\/(www\.)?linkedin\.com\/(in|company)\/[\w-]+\/?$/i;
  return pattern.test(url);
}

function extractProfileId(url: string): string | null {
  const match = url.match(/linkedin\.com\/in\/([\w-]+)/);
  return match ? match[1] : null;
}
