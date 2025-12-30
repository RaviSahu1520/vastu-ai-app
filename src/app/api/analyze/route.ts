/**
 * Vastu Analysis API Route
 * POST /api/analyze
 * 
 * Accepts: multipart/form-data with image, northDirection, and optional notes
 * Returns: Vastu analysis report in markdown format
 */

import { NextRequest, NextResponse } from 'next/server';
import { analyzeFloorPlan } from '@/lib/gemini';
import { generateVastuReport } from '@/lib/glm';
import { checkRateLimit, getClientIP, createRateLimitResponse } from '@/lib/rate-limiter';

// Supported image types
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
    try {
        // Rate limiting
        const clientIP = getClientIP(request);
        const rateLimit = checkRateLimit(clientIP);

        if (!rateLimit.allowed) {
            return createRateLimitResponse(rateLimit.resetTime);
        }

        // Parse form data
        const formData = await request.formData();
        const image = formData.get('image') as File | null;
        const northDirection = formData.get('northDirection') as string || 'up';
        const notes = formData.get('notes') as string || '';

        // Validate image
        if (!image) {
            return NextResponse.json(
                { error: 'No image provided', message: 'Please upload a floor plan image.' },
                { status: 400 }
            );
        }

        if (!ALLOWED_TYPES.includes(image.type)) {
            return NextResponse.json(
                {
                    error: 'Invalid file type',
                    message: 'Please upload a JPEG, PNG, or WebP image.',
                    allowedTypes: ALLOWED_TYPES
                },
                { status: 400 }
            );
        }

        if (image.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                {
                    error: 'File too large',
                    message: 'Image must be less than 5MB. Please resize and try again.',
                    maxSize: MAX_FILE_SIZE
                },
                { status: 400 }
            );
        }

        // Validate north direction
        const validDirections = ['up', 'down', 'left', 'right', 'unknown'];
        if (!validDirections.includes(northDirection.toLowerCase())) {
            return NextResponse.json(
                {
                    error: 'Invalid direction',
                    message: 'North direction must be one of: up, down, left, right, unknown',
                    validDirections
                },
                { status: 400 }
            );
        }

        // Convert image to base64
        const imageBuffer = await image.arrayBuffer();
        const base64Image = Buffer.from(imageBuffer).toString('base64');

        // Step 1: Analyze floor plan with Gemini Vision
        console.log('Analyzing floor plan with Gemini Vision...');
        const floorPlanAnalysis = await analyzeFloorPlan(
            base64Image,
            image.type,
            northDirection.toLowerCase()
        );

        // Step 2: Generate Vastu report with GLM-4.7
        console.log('Generating Vastu report with GLM...');
        const vastuReport = await generateVastuReport(floorPlanAnalysis, notes);

        // Return successful response
        return NextResponse.json({
            success: true,
            data: {
                floorPlanAnalysis,
                report: vastuReport,
                metadata: {
                    northDirection,
                    hasUserNotes: notes.length > 0,
                    analyzedAt: new Date().toISOString(),
                },
            },
            rateLimit: {
                remaining: rateLimit.remaining,
                resetTime: new Date(rateLimit.resetTime).toISOString(),
            },
        });

    } catch (error) {
        console.error('Analysis error:', error);

        // Handle specific error types
        if (error instanceof Error) {
            if (error.message.includes('API key')) {
                return NextResponse.json(
                    {
                        error: 'Configuration error',
                        message: 'API keys not configured. Please check server configuration.'
                    },
                    { status: 503 }
                );
            }

            if (error.message.includes('Failed to extract JSON')) {
                return NextResponse.json(
                    {
                        error: 'Analysis failed',
                        message: 'Could not analyze the floor plan. Please try with a clearer image.'
                    },
                    { status: 422 }
                );
            }
        }

        // Generic error response
        return NextResponse.json(
            {
                error: 'Internal server error',
                message: 'An unexpected error occurred. Please try again later.'
            },
            { status: 500 }
        );
    }
}

// Handle unsupported methods
export async function GET() {
    return NextResponse.json(
        { error: 'Method not allowed', message: 'Use POST to submit floor plans for analysis.' },
        { status: 405 }
    );
}
