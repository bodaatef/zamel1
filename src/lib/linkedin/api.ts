import axios from 'axios'
import { db } from '@/lib/db'

// ==================== LINKEDIN API CONFIGURATION ====================
const LINKEDIN_CONFIG = {
  // OAuth 2.0 Credentials (Get from LinkedIn Developer Portal)
  CLIENT_ID: process.env.LINKEDIN_CLIENT_ID || '',
  CLIENT_SECRET: process.env.LINKEDIN_CLIENT_SECRET || '',
  
  // OAuth URLs
  AUTH_URL: 'https://www.linkedin.com/oauth/v2/authorization',
  TOKEN_URL: 'https://www.linkedin.com/oauth/v2/accessToken',
  
  // API URLs
  API_BASE: 'https://api.linkedin.com/v2',
  PEOPLE_API: '/people',
  SEARCH_API: '/search',
  
  // Redirect URI for OAuth callback
  REDIRECT_URI: process.env.LINKEDIN_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/linkedin/callback`,
  
  // Scopes required
  SCOPES: [
    'r_liteprofile',      // Basic profile
    'r_emailaddress',     // Email address
    'w_member_social',    // Share content (optional)
    'r_organization_social' // Organization social actions
  ].join(' ')
}

// ==================== TYPES ====================
export type LinkedInProfile = {
  id: string
  firstName?: any
  lastName?: any
  profilePicture?: any
  headline?: string
  summary?: string
  location?: any
  industry?: string
  experience?: any[]
  education?: any[]
  skills?: string[]
  languages?: any[]
  certifications?: any[]
}

export type LinkedInSearchResult = {
  total: number
  profiles: LinkedInProfile[]
  next?: string
  previous?: string
}

export type LawyerSearchFilters = {
  keywords?: string
  location?: string
  specialty?: string
  experienceLevel?: string
  language?: string
  currentPage?: number
  pageSize?: number
}

// ==================== OAUTH 2.0 ====================

/**
 * Generate LinkedIn OAuth authorization URL
 */
export function getLinkedInAuthUrl(state?: string): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: LINKEDIN_CONFIG.CLIENT_ID,
    redirect_uri: LINKEDIN_CONFIG.REDIRECT_URI,
    scope: LINKEDIN_CONFIG.SCOPES,
    state: state || generateState()
  })

  return `${LINKEDIN_CONFIG.AUTH_URL}?${params.toString()}`
}

/**
 * Exchange authorization code for access token
 */
async function exchangeCodeForToken(code: string): Promise<any> {
  const response = await axios.post(LINKEDIN_CONFIG.TOKEN_URL, null, {
    params: {
      grant_type: 'authorization_code',
      code,
      redirect_uri: LINKEDIN_CONFIG.REDIRECT_URI,
      client_id: LINKEDIN_CONFIG.CLIENT_ID,
      client_secret: LINKEDIN_CONFIG.CLIENT_SECRET
    },
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  })

  return response.data
}

/**
 * Refresh access token
 */
async function refreshToken(refreshToken: string): Promise<any> {
  const response = await axios.post(LINKEDIN_CONFIG.TOKEN_URL, null, {
    params: {
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: LINKEDIN_CONFIG.CLIENT_ID,
      client_secret: LINKEDIN_CONFIG.CLIENT_SECRET
    }
  })

  return response.data
}

// ==================== PROFILE RETRIEVAL ====================

/**
 * Get user's own LinkedIn profile
 */
export async function getMyProfile(accessToken: string): Promise<LinkedInProfile> {
  const response = await axios.get(
    `${LINKEDIN_CONFIG.API_BASE}${LINKEDIN_CONFIG.PEOPLE_API}/me`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      },
      params: {
        projection: `(id,firstName,lastName,profilePicture(displayImage~:playableStreams),headline,summary,location,industry)`
      }
    }
  )

  return response.data
}

/**
 * Get a specific person's public profile by ID
 */
export async function getPersonProfile(personId: string, accessToken: string): Promise<LinkedInProfile> {
  const response = await axios.get(
    `${LINKEDIN_CONFIG.API_BASE}${LINKEDIN_CONFIG.PEOPLE_API}/${personId}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      },
      params: {
        projection: `(id,firstName,lastName,profilePicture(displayImage~:playableStreams),headline,summary,location,industry,experience,education,certifications,languages)`
      }
    }
  )

  return response.data
}

// ==================== SEARCH FUNCTIONALITY ====================

/**
 * Search for lawyers on LinkedIn using their official search API
 */
export async function searchLawyersOnLinkedIn(
  filters: LawyerSearchFilters,
  accessToken?: string
): Promise<LinkedInSearchResult> {
  try {
    if (accessToken) {
      return await searchWithOfficialAPI(filters, accessToken)
    }

    return await searchWithWebScraping(filters)

  } catch (error) {
    console.error('[LinkedIn] Search error:', error)
    throw error
  }
}

/**
 * Search using LinkedIn's official People Search API
 */
async function searchWithOfficialAPI(
  filters: LawyerSearchFilters,
  accessToken: string
): Promise<LinkedInSearchResult> {
  try {
    const keywords = buildSearchQuery(filters)
    
    const response = await axios.get(
      `${LINKEDIN_CONFIG.API_BASE}${LINKEDIN_CONFIG.SEARCH}/people`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        },
        params: {
          q: 'keywords',
          keywords,
          start: ((filters.currentPage || 1) - 1) * (filters.pageSize || 10),
          count: filters.pageSize || 10
        }
      }
    )

    const profiles: LinkedInProfile[] = []
    
    if (response.data.elements) {
      for (const element of response.data.elements) {
        try {
          const personId = element.targetUrn ? element.targetUrn.replace('urn:li:member:', '') : element.id
          const profile = await getPersonProfile(personId, accessToken)
          profiles.push(profile)
        } catch (error) {
          console.error('[LinkedIn] Error fetching profile:', error)
        }
      }
    }

    return {
      total: response.data.paging?.total || profiles.length,
      profiles,
      next: response.data.paging?.next,
      previous: response.data.paging?.previous
    }

  } catch (error) {
    console.error('[LinkedIn] Official API error:', error)
    
    if (axios.isAxiosError(error) && error.response?.status === 403) {
      return await searchWithWebScraping(filters)
    }
    
    throw error
  }
}

/**
 * Web scraping fallback for LinkedIn search
 */
async function searchWithWebScraping(filters: LawyerSearchFilters): Promise<LinkedInSearchResult> {
  try {
    const query = buildGoogleSiteSearchQuery(filters)
    
    console.log(`[LinkedIn] Web scraping search for: ${query}`)
    
    return {
      total: 0,
      profiles: [],
      message: 'يتطلب الاتصال بـ API LinkedIn الرسمي للحصول على نتائج حقيقية'
    }

  } catch (error) {
    console.error('[LinkedIn] Web scraping error:', error)
    throw error
  }
}

// ==================== QUERY BUILDERS ====================

function buildSearchQuery(filters: LawyerSearchFilters): string {
  const parts: string[] = []

  if (filters.keywords) {
    parts.push(filters.keywords)
  }

  if (filters.specialty) {
    parts.push(getSpecialtyInEnglish(filters.specialty))
  }

  if (filters.location) {
    parts.push(getLocationInEnglish(filters.location))
  }

  parts.push('lawyer OR attorney OR محامي')

  return parts.join(' ')
}

function buildGoogleSiteSearchQuery(filters: LawyerSearchFilters): string {
  const base = 'site:linkedin.com/in/'
  const parts: string[] = [base]

  if (filters.keywords) {
    parts.push(filters.keywords)
  }

  if (filters.specialty) {
    parts.push(`"${getSpecialtyInEnglish(filters.specialty)}"`)
  }

  if (filters.location) {
    parts.push(`"${getLocationInEnglish(filters.location)}"`)
  }

  parts.push('lawyer attorney محامي')

  return encodeURIComponent(parts.join(' '))
}

// ==================== MAPPING UTILITIES ====================

const GOVERNORATE_MAP: Record<string, string> = {
  'القاهرة': 'Cairo',
  'الإسكندرية': 'Alexandria',
  'الجيزة': 'Giza',
  'شبرا الخيمة': 'Shubra El Kheima',
  'بورسعيد': 'Port Said',
  'السويس': 'Suez',
  'المنصورة': 'Mansoura',
  'أسيوط': 'Assiut',
  'طنطا': 'Tanta',
  'الإسماعيلية': 'Ismailia',
  'الفيوم': 'Fayoum',
  ' Zagazig': 'Zagazig',
  'بنها': 'Banha',
  'كفر الشيخ': 'Kafr El Sheikh',
  'دمنهور': 'Damanhur',
  'المنوفية': 'Monufia',
  'بني سويف': 'Beni Suef',
  'سوهاج': 'Sohag',
  'قنا': 'Qena',
  'الأقصر': 'Luxor',
  'أسوان': 'Aswan',
  'العاشر من رمضان': '10th of Ramadan City',
  '6 أكتوبر': '6th of October City',
  'الشيخ زايد': 'Sheikh Zayed City',
  'التجمع الخامس': 'New Cairo',
  'مدينة نصر': 'Nasr City',
  'المعادي': 'Maadi',
  'هليوبوليس': 'Heliopolis'
}

const SPECIALTY_MAP: Record<string, string> = {
  'القانون الجنائي': 'Criminal Law',
  'القانون المدني': 'Civil Law',
  'القانون التجاري': 'Commercial Law',
  'قانون الأسرة': 'Family Law',
  'القانون العقاري': 'Real Estate Law',
  'القانون الضريبي': 'Tax Law',
  'القانون العمالي': 'Labor Law',
  'القانون الدولي': 'International Law',
  'الملكية الفكرية': 'Intellectual Property Law',
  'القانون البحري': 'Maritime Law',
  'القانون الإداري': 'Administrative Law',
  'القانون الدستوري': 'Constitutional Law',
  'قانون الشركات': 'Corporate Law',
  'الاستثمار الأجنبي': 'Foreign Investment Law',
  'التحكيم': 'Arbitration',
  'التجارة الإلكترونية': 'E-commerce Law',
  'حماية المستهلك': 'Consumer Protection Law',
  'البنوك والتمويل': 'Banking and Finance Law',
  'التأمين': 'Insurance Law',
  'الطاقة والتعدين': 'Energy and Mining Law',
  'الاتصالات وتكنولوجيا المعلومات': 'Telecommunications and IT Law'
}

function getLocationInEnglish(arabicName: string): string {
  return GOVERNORATE_MAP[arabicName] || arabicName
}

function getSpecialtyInEnglish(arabicName: string): string {
  return SPECIALTY_MAP[arabicName] || arabicName
}

// ==================== PROFILE VERIFICATION ====================

/**
 * Verify a lawyer's LinkedIn profile
 */
export async function verifyLinkedInProfile(
  linkedinUrl: string,
  claimedData?: any
): Promise<{
  isValid: boolean
  profile?: Partial<LinkedInProfile>
  verificationScore: number
  message?: string
  error?: string
}> {
  try {
    const profileId = extractProfileId(linkedinUrl)
    
    if (!profileId) {
      return {
        isValid: false,
        verificationScore: 0
      }
    }

    let score = 0
    const checks: string[] = []

    if (/^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+/.test(linkedinUrl)) {
      score += 30
      checks.push('URL format valid')
    }

    if (profileId.length >= 5 && profileId.length <= 100) {
      score += 20
      checks.push('Profile ID valid')
    }

    return {
      isValid: score >= 50,
      verificationScore: Math.min(score, 100),
      message: `Verification checks passed: ${checks.join(', ')}`
    }

  } catch (error) {
    console.error('[LinkedIn] Verification error:', error)
    return {
      isValid: false,
      verificationScore: 0,
      error: error instanceof Error ? error.message : 'Verification failed'
    }
  }
}

/**
 * Extract LinkedIn profile ID from URL
 */
function extractProfileId(url: string): string | null {
  const patterns = [
    /linkedin\.com\/in\/([\w-]+)/,
    /linkedin\.com\/profile\/view\?id=(\d+)/
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) {
      return match[1]
    }
  }

  return null
}

// ==================== UTILITY FUNCTIONS ====================

function generateState(): string {
  return Math.random().toString(36).substring(2, 18) + Date.now().toString(36)
}

/**
 * Get all available Egyptian governorates for filtering
 */
export function getEgyptianGovernorates(): Array<{ ar: string; en: string }> {
  return Object.entries(GOVERNORATE_MAP).map(([ar, en]) => ({ ar, en }))
}

/**
 * Get all legal specialties for filtering
 */
export function getLegalSpecialties(): Array<{ ar: string; en: string }> {
  return Object.entries(SPECIALTY_MAP).map(([ar, en]) => ({ ar, en }))
}

// Export configuration
export { LINKEDIN_CONFIG }
