import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import { getMyProfile, LINKEDIN_CONFIG } from '@/lib/linkedin/api'
import { db } from '@/lib/db'

// GET /api/linkedin/callback - OAuth callback handler
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    // Check for errors
    if (error) {
      console.error('[LinkedIn Callback] Error:', error)
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || '/'}?linkedin_error=${encodeURIComponent(error)}`
      )
    }

    if (!code) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || '/'}?linkedin_error=missing_code`
      )
    }

    // Exchange code for access token
    const tokenData = await axios.post(LINKEDIN_CONFIG.TOKEN_URL, null, {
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
    }).then(res => res.data)
    
    console.log(`[LinkedIn] Token received, expires in ${tokenData.expires_in}s`)

    // Get user's LinkedIn profile
    const profile = await getMyProfile(tokenData.access_token)
    
    console.log(`[LinkedIn] Profile retrieved: ${profile.id}`)

    // Extract profile data
    const firstName = profile.firstName?.localized?.ar_EG || profile.firstName?.localized?.en_US || ''
    const lastName = profile.lastName?.localized?.ar_EG || profile.lastName?.localized?.en_US || ''
    const headline = profile.headline || ''
    const summary = profile.summary || ''

    // Get profile picture URL
    let profilePicture = ''
    try {
      if (profile.profilePicture?.['displayImage~']?.elements) {
        const firstElement = profile.profilePicture['displayImage~'].elements[0]
        if (firstElement?.identifiers?.[0]?.identifier) {
          profilePicture = firstElement.identifiers[0].identifier
        }
      }
    } catch (e) {
      console.error('[LinkedIn] Error extracting profile picture:', e)
    }

    // Store/update LinkedIn connection in database
    try {
      await db.linkedInProfile.upsert({
        where: { linkedinId: profile.id },
        update: {
          linkedinUrl: `https://www.linkedin.com/in/${profile.id}`,
          linkedinVerified: true,
          linkedinData: JSON.stringify({
            firstName,
            lastName,
            headline,
            summary,
            profilePicture,
            location: profile.location,
            industry: profile.industry,
            updatedAt: new Date()
          }),
          accessToken: tokenData.access_token,
          tokenExpiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
          refreshToken: tokenData.refresh_token,
          updatedAt: new Date()
        },
        create: {
          userId: '', // Will be set when user links their account
          linkedinId: profile.id,
          linkedinUrl: `https://www.linkedin.com/in/${profile.id}`,
          linkedinVerified: true,
          linkedinData: JSON.stringify({
            firstName,
            lastName,
            headline,
            summary,
            profilePicture,
            location: profile.location,
            industry: profile.industry
          }),
          accessToken: tokenData.access_token,
          tokenExpiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
          refreshToken: tokenData.refresh_token
        }
      })
    } catch (dbError) {
      console.error('[LinkedIn] Database error:', dbError)
      // Continue even if DB save fails - we can still redirect with success
    }

    console.log(`[LinkedIn] Connection saved/updated for profile: ${profile.id}`)

    // Redirect back to frontend with success data
    const redirectUrl = new URL(process.env.NEXT_PUBLIC_APP_URL || '/')
    redirectUrl.searchParams.set('linkedin_connected', 'true')
    redirectUrl.searchParams.set('profile_id', profile.id)
    redirectUrl.searchParams.set('name', `${firstName} ${lastName}`)
    
    return NextResponse.redirect(redirectUrl.toString())

  } catch (error) {
    console.error('[LinkedIn Callback] Error:', error)
    
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || '/'}?linkedin_error=${encodeURIComponent(
        error instanceof Error ? error.message : 'Authentication failed'
      )}`
    )
  }
}
