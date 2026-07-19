/**
 * 🏥 Health Check API Endpoints
 * نقاط نهاية فحص الصحة
 */

import { NextRequest, NextResponse } from 'next/server'
import { 
  getHealthStatus, 
  livenessCheck, 
  readinessCheck,
  getFullMetrics 
} from '@/lib/monitoring/health'

// GET /api/health - Full health status
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  
  try {
    switch (type) {
      case 'live':
        // Liveness probe (lightweight)
        return NextResponse.json(await livenessCheck())
      
      case 'ready':
        // Readiness probe (checks dependencies)
        return NextResponse.json(await readinessCheck())
      
      case 'metrics':
        // Full metrics
        return NextResponse.json(await getFullMetrics())
      
      default:
        // Full health check
        const health = await getHealthStatus()
        
        const statusCode = health.status === 'healthy' ? 200 
          : health.status === 'degraded' ? 200 
          : 503
        
        return NextResponse.json(health, { 
          status: statusCode,
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'X-Health-Status': health.status
          }
        })
    }
    
  } catch (error) {
    console.error('[Health] Check error:', error)
    
    return NextResponse.json(
      { 
        status: 'error',
        message: error instanceof Error ? error.message : 'Health check failed',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

// HEAD /api/health - Quick health check (for load balancers)
export async function HEAD() {
  try {
    const health = await getHealthStatus()
    
    return new Response(null, {
      status: health.status === 'healthy' ? 200 : 503,
      headers: {
        'X-Health-Status': health.status,
        'X-Uptime': String(health.uptime),
        'Cache-Control': 'no-cache'
      }
    })
  } catch {
    return new Response(null, { status: 503 })
  }
}
