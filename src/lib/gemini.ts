/**
 * Gemini Vision API Integration
 * Extracts structured layout information from floor plan images
 * Does NOT perform Vastu analysis - only spatial extraction
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Type definitions for floor plan analysis
export interface RoomInfo {
  name: string;
  direction: string;
  notes?: string;
}

export interface FloorPlanAnalysis {
  north_assumed: 'up' | 'down' | 'left' | 'right' | 'unknown';
  rooms: RoomInfo[];
  entrance?: {
    direction: string;
    type?: string;
  };
  kitchen?: {
    direction: string;
  };
  toilets?: {
    count: number;
    directions: string[];
  };
  staircase?: {
    direction: string;
    type?: string;
  };
  balconies?: {
    count: number;
    directions: string[];
  };
  open_spaces?: string[];
  center_area?: string;
  plot_shape?: string;
  compass_visible: boolean;
  notes: string;
}

// Gemini Vision prompt for floor plan extraction
const FLOOR_PLAN_EXTRACTION_PROMPT = `You are a floor plan analyzer. Your task is to extract ONLY factual spatial information from this floor plan image.

IMPORTANT: Do NOT provide any Vastu analysis, recommendations, or judgments. Only extract what you can see.

Extract the following information and return as JSON:

1. **Rooms**: List all visible rooms with their names and approximate compass directions (N, NE, E, SE, S, SW, W, NW, Center)
2. **Main Entrance**: Location and direction
3. **Kitchen**: Location/direction if visible
4. **Toilets/Bathrooms**: Count and their directions
5. **Staircase**: Location if visible
6. **Balconies**: Count and directions
7. **Open Spaces**: Courtyards, terraces, open areas
8. **Center Area**: What's in the center of the layout
9. **Plot Shape**: Regular, L-shaped, irregular, etc.
10. **Compass**: Is there a compass/north indicator visible?

Return ONLY valid JSON in this exact format:
{
  "north_assumed": "up|down|left|right|unknown",
  "rooms": [
    {"name": "Room Name", "direction": "Direction", "notes": "optional notes"}
  ],
  "entrance": {"direction": "Direction", "type": "main/side"},
  "kitchen": {"direction": "Direction"},
  "toilets": {"count": 0, "directions": ["Direction"]},
  "staircase": {"direction": "Direction", "type": "internal/external"},
  "balconies": {"count": 0, "directions": ["Direction"]},
  "open_spaces": ["Description"],
  "center_area": "Description of center",
  "plot_shape": "Shape description",
  "compass_visible": true/false,
  "notes": "Any additional observations"
}

If you cannot determine something, use "unknown" or omit that field.
Base directions on the provided north direction or visible compass.`;

/**
 * Analyzes a floor plan image using Gemini Vision API
 * @param imageBase64 - Base64 encoded image data
 * @param mimeType - Image MIME type (image/jpeg or image/png)
 * @param northDirection - User-specified north direction
 * @returns Structured floor plan analysis
 */
export async function analyzeFloorPlan(
  imageBase64: string,
  mimeType: string,
  northDirection: string = 'up'
): Promise<FloorPlanAnalysis> {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY not set, returning mock response');
    return getMockFloorPlanAnalysis(northDirection);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3-pro' });

    // Add north direction context to prompt
    const contextualPrompt = `${FLOOR_PLAN_EXTRACTION_PROMPT}

The user has indicated that NORTH is pointing "${northDirection}" in this image. Use this as the reference for all directions.`;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: mimeType,
          data: imageBase64,
        },
      },
      contextualPrompt,
    ]);

    const response = await result.response;
    const text = response.text();

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from Gemini response');
    }

    const analysis: FloorPlanAnalysis = JSON.parse(jsonMatch[0]);

    // Ensure north_assumed matches user input
    analysis.north_assumed = northDirection as FloorPlanAnalysis['north_assumed'];

    return analysis;
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error(`Floor plan analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Returns a mock floor plan analysis for testing without API key
 */
function getMockFloorPlanAnalysis(northDirection: string): FloorPlanAnalysis {
  return {
    north_assumed: northDirection as FloorPlanAnalysis['north_assumed'],
    rooms: [
      { name: 'Living Room', direction: 'North-East', notes: 'Main living area' },
      { name: 'Master Bedroom', direction: 'South-West' },
      { name: 'Bedroom 2', direction: 'North-West' },
      { name: 'Kitchen', direction: 'South-East' },
      { name: 'Dining Area', direction: 'Center' },
    ],
    entrance: { direction: 'North', type: 'main' },
    kitchen: { direction: 'South-East' },
    toilets: { count: 2, directions: ['North-West', 'South'] },
    staircase: { direction: 'West', type: 'internal' },
    balconies: { count: 1, directions: ['East'] },
    open_spaces: ['Small courtyard in center'],
    center_area: 'Open dining area',
    plot_shape: 'Rectangular',
    compass_visible: false,
    notes: 'Mock analysis - Gemini API key not configured. This is sample data for testing.',
  };
}
