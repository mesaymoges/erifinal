import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { SubscriptionConfirmationEmail } from '@/emails/subscription-confirmation';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Validate email presence
    if (!email || !email.trim()) {
      return NextResponse.json({
        success: false,
        error: "Email is required"
      }, { status: 400 });
    }

    // Validate email format
    if (!EMAIL_REGEX.test(email.trim())) {
      return NextResponse.json({
        success: false,
        error: "Invalid email format"
      }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // During build phase, return success without DB operation
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL === 'undefined') {
      console.log("Database not available (build phase), skipping subscription");
      return NextResponse.json({
        success: true,
        message: "Subscription recorded (build mode)"
      }, { status: 200 });
    }

    // Lazy import db only when needed (runtime)
    const { db } = await import('@/db');
    const { subscriptionEmails } = await import('@/db/schema');

    try {
      // Let database handle createdAt with defaultNow()
      await db.insert(subscriptionEmails)
        .values({
          email: normalizedEmail,
          source: 'website',
          confirmedAt: null
        });
      
      // Fetch current metrics for the email
      let metrics = {
        papers_et: 0,
        institutions_et: 0,
        institutions_non_et_incl_unknown: 0,
        authors_et: 0,
        authors_non_et_incl_unknown: 0,
      };

      try {
        const metricsRes = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'https://simple-search-system.vercel.app'}/api/metrics`, {
          cache: 'no-store'
        });
        if (metricsRes.ok) {
          metrics = await metricsRes.json();
        }
      } catch (metricsError) {
        console.error('Failed to fetch metrics for email:', metricsError);
        // Continue with default metrics
      }

      // Send confirmation email if Resend API key is available
      if (process.env.RESEND_API_KEY) {
        try {
          const resend = new Resend(process.env.RESEND_API_KEY);
          
          const { data, error } = await resend.emails.send({
            from: 'ERI <onboarding@resend.dev>', // Use Resend's test domain
            to: normalizedEmail,
            subject: '✓ Welcome to ERI — Ethiopian Research Index',
            react: SubscriptionConfirmationEmail({ metrics }),
          });

          if (error) {
            console.error('Resend API error:', error);
          } else {
            console.log(`✅ Confirmation email sent to ${normalizedEmail}. Email ID: ${data?.id}`);
          }
        } catch (emailError: any) {
          console.error('Failed to send confirmation email:', emailError);
          // Don't fail the subscription if email fails
        }
      } else {
        console.warn('⚠️ RESEND_API_KEY not configured, skipping email');
      }

      return NextResponse.json({
        success: true,
        message: "Successfully subscribed"
      }, { status: 200 });

    } catch (dbError: any) {
      console.error('Database error:', dbError);
      // Handle duplicate email gracefully
      if (dbError?.message?.includes('duplicate key') || 
          dbError?.message?.includes('UNIQUE constraint') ||
          dbError?.code === '23505') {
        return NextResponse.json({
          success: true,
          message: "Already subscribed"
        }, { status: 200 });
      }
      throw dbError;
    }

  } catch (error: any) {
    console.error('POST /api/subscribe error:', error);
    return NextResponse.json({
      success: false,
      error: error?.message || "Subscription failed"
    }, { status: 500 });
  }
}