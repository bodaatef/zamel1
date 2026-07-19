/**
 * LinkedIn Search API
 * واجهة البحث عن المحامين عبر LinkedIn
 */

import { NextRequest, NextResponse } from 'next/server';
import { sanitizeInput, detectSuspiciousActivity, anonymizeIP } from '@/lib/auth/security';
import { checkAPIRateLimit, getRateLimitHeaders } from '@/lib/auth/rate-limit';

// Mock LinkedIn data (in production, this would integrate with LinkedIn API or web scraping)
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
  {
    id: 'li-4',
    name: 'نورا أحمد علي',
    nameEn: 'Noura Ahmed Ali',
    title: 'Intellectual Property & Technology Lawyer',
    company: 'TechLegal Egypt',
    location: 'الإسكندرية، مصر',
    governorate: 'alexandria',
    profileUrl: 'https://linkedin.com/in/noura-ali-ip-tech',
    about: 'محامية متخصصة في الملكية الفكرية وقانون التكنولوجيا.',
    experience: [
      { title: 'IP Practice Head', company: 'TechLegal Egypt', duration: '2020 - الآن' },
      { title: 'IP Associate', company: 'Rouse Legal', duration: '2017 - 2020' },
    ],
    education: [
      { school: 'Alexandria University', degree: 'LLB', field: 'قانون' },
      { school: 'WIPO Academy', degree: 'Diploma', field: 'IP Law' },
    ],
    skills: ['Trademark Registration', 'Patent Law', 'Copyright', 'Data Privacy'],
    certifications: ['Trademark Agent', 'GDPR Compliance'],
    languages: ['العربية', 'English', 'Deutsch'],
    specialty: ['intellectual-property'],
    followerCount: 950,
    isActive: false,
  },
  {
    id: 'li-5',
    name: 'عمر حسام الدين',
    nameEn: 'Omar Hossam El Din',
    title: 'International Investment Lawyer | FIDIC Certified',
    company: 'Hossam El Din International Legal',
    location: 'القاهرة الجديدة، مصر',
    governorate: 'cairo',
    profileUrl: 'https://linkedin.com/in/omar-hossam-investment',
    about: 'مستشار قانوني دولي متخصص في الاستثمار الأجنبي والمشاريع الكبرى.',
    experience: [
      { title: 'Founding Partner', company: 'Hossam El Din Legal', duration: '2016 - الآن' },
      { title: 'Legal Director', company: 'Orascom Construction', duration: '2008 - 2016' },
    ],
    education: [
      { school: 'American University in Cairo', degree: 'LLB', field: 'قانون' },
      { school: 'University of London', degree: 'LLM', field: 'International Business Law' },
    ],
    skills: ['FIDIC Contracts', 'Investment Law', 'Project Finance', 'Arbitration'],
    certifications: ['FIDIC Certified Adjudicator', 'CIArb Arbiter'],
    languages: ['العربية', 'English', 'Français', 'Deutsch'],
    specialty: ['commercial-lawyer', 'corporate-lawyer'],
    followerCount: 4200,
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
 * GET /api/linkedin/search - Search lawyers on LinkedIn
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
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
    };

    // Validate pagination
    if (filters.page < 1) filters.page = 1;
    if (filters.limit < 1 || filters.limit > 50) filters.limit = 10;

    // ==================== SEARCH LOGIC ====================
    
    let results = [...linkedinLawyersDB];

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

    // Pagination
    const totalResults = results.length;
    const totalPages = Math.ceil(totalResults / filters.limit);
    const startIndex = (filters.page - 1) * filters.limit;
    const paginatedResults = results.slice(startIndex, startIndex + filters.limit);

    // ==================== RESPONSE ====================
    
    const responseTime = Date.now() - startTime;
    
    const response = NextResponse.json({
      success: true,
      data: {
        lawyers: paginatedResults,
        pagination: {
          currentPage: filters.page,
          totalPages,
          totalResults,
          hasNextPage: filters.page < totalPages,
          hasPrevPage: filters.page > 1,
        },
        filters: {
          query: filters.query,
          governorate: filters.governorate,
          specialty: filters.specialty,
        },
        meta: {
          responseTime: `${responseTime}ms`,
          timestamp: new Date().toISOString(),
          source: 'LinkedIn Integration (Demo)',
        },
      },
    });

    // Add rate limit headers
    Object.entries(getRateLimitHeaders(checkAPIRateLimit(rateLimitKey))).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    // Security headers
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');

    console.log(`[LINKEDIN] Search completed in ${responseTime}ms - ${totalResults} results`);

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
 * POST /api/linkedin/import - Import/verify LinkedIn profile
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { linkedinUrl, linkedinId } = body;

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

    // In production, this would:
    // 1. Call LinkedIn API to fetch profile
    // 2. Verify the user owns this profile
    // 3. Cache the data
    
    // Mock response
    return NextResponse.json({
      success: true,
      data: {
        message: 'Profile import initiated',
        status: 'pending_verification',
        instructions: 'Please verify your LinkedIn account to complete import.',
      },
    });

  } catch (error) {
    console.error('[LINKEDIN] Import error:', error);
    
    return NextResponse.json(
      { success: false, error: 'Failed to import LinkedIn profile' },
      { status: 500 }
    );
  }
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

function isValidLinkedInUrl(url: string): boolean {
  const pattern = /^https?:\/\/(www\.)?linkedin\.com\/(in|company)\/[\w-]+\/?$/i;
  return pattern.test(url);
}
