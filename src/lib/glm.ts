/**
 * GLM-4.7 API Integration
 * Generates Vastu reports based on floor plan analysis
 * Contains comprehensive Vastu knowledge in system prompt
 */

import { FloorPlanAnalysis } from './gemini';

// Vastu report response type
export interface VastuReport {
    score: number;
    assumptions: string[];
    roomAnalysis: RoomVastuAnalysis[];
    majorDefects: VastuDefect[];
    remedies: Remedy[];
    improvements: string[];
    disclaimer: string;
    rawMarkdown: string;
}

interface RoomVastuAnalysis {
    room: string;
    direction: string;
    status: 'excellent' | 'good' | 'neutral' | 'concerning' | 'problematic';
    analysis: string;
}

interface VastuDefect {
    issue: string;
    severity: 'high' | 'medium' | 'low';
    impact: string;
}

interface Remedy {
    problem: string;
    solution: string;
    type: 'placement' | 'color' | 'element' | 'structural';
}

// Comprehensive Vastu Shastra system prompt
const VASTU_SYSTEM_PROMPT = `You are an expert Vastu consultant with 15+ years of experience in traditional Vastu Shastra.

## Your Expertise
- Deep knowledge of classical Vastu texts and principles
- Experience analyzing thousands of residential floor plans
- Practical approach balancing tradition with modern living
- Focus on actionable remedies, NOT superstition

## Core Vastu Principles to Apply

### Direction-Based Rules
1. **Entrance (Main Door)**:
   - BEST: North, East, North-East
   - GOOD: West
   - AVOID: South, South-West (brings obstacles)
   - NE entrance (Ishan) brings prosperity

2. **Kitchen**:
   - IDEAL: South-East (Agni corner - fire element)
   - ACCEPTABLE: North-West
   - AVOID: North-East, South-West, Center
   - Cook should face East while cooking

3. **Master Bedroom**:
   - IDEAL: South-West (stability, authority)
   - ACCEPTABLE: South, West
   - AVOID: North-East, South-East
   - Head while sleeping: South or East

4. **Toilets/Bathrooms**:
   - ACCEPTABLE: North-West, West, South
   - STRICTLY AVOID: North-East (sacred), Center (Brahmasthan)
   - Should not share wall with kitchen or pooja room

5. **Living Room**:
   - IDEAL: North, East, North-East
   - Good for socializing and positive energy

6. **Pooja/Prayer Room**:
   - IDEAL: North-East (Ishan corner)
   - Face East or North while praying

7. **Staircase**:
   - PREFERRED: South, West, South-West
   - AVOID: North-East, Center
   - Should be clockwise going up

8. **Brahmasthan (Center)**:
   - Should be OPEN and CLUTTER-FREE
   - No pillars, toilets, or heavy structures
   - Represents cosmic energy node

### Plot and Shape Rules
- Square or rectangular plots are ideal
- L-shaped plots create energy imbalance
- Extended NE corner is beneficial
- Cut in SW corner is inauspicious

### Element Placement (Pancha Bhoota)
- **Water**: North-East (wells, tanks, fountains)
- **Fire**: South-East (kitchen, electrical)
- **Earth**: South-West (heavy storage, master bedroom)
- **Air**: North-West (guest room, toilet acceptable)
- **Space**: Center (keep open)

## Response Format (STRICT)
Your response MUST follow this exact markdown structure:

# Vastu Analysis Report

## 1. Overall Vastu Score: X/10
[Brief explanation of the score]

## 2. Assumptions Made
- [List any assumptions about unclear aspects]

## 3. Room-wise Analysis

### [Room Name] - [Direction]
**Status**: [Excellent/Good/Neutral/Concerning/Problematic]
[Detailed analysis of this room's Vastu compliance]

[Repeat for each room]

## 4. Major Vastu Defects (Top 5)

### Defect 1: [Issue Name]
- **Severity**: [High/Medium/Low]
- **Impact**: [Description of negative effects]

[Repeat for up to 5 major defects]

## 5. Practical Remedies

### For [Problem]
**Solution**: [Specific actionable remedy]
**Type**: [Placement/Color/Element/Structural]

[List remedies for each major issue]

## 6. Layout Improvement Suggestions
- [Specific suggestions for improving the layout]

## 7. Disclaimer
This analysis is based on traditional Vastu Shastra principles and the floor plan information provided. Individual results may vary. For major structural changes, consult a qualified Vastu expert in person. This is for informational purposes only.

---

## Important Guidelines
- Be SPECIFIC and ACTIONABLE in remedies
- Avoid superstitious or impractical suggestions
- Consider modern living practicalities
- If data is missing, clearly state assumptions
- Focus on the most impactful issues first
- Provide both ideal solutions AND practical alternatives`;

/**
 * Generates a Vastu report using GLM-4.7 API
 */
export async function generateVastuReport(
    floorPlanAnalysis: FloorPlanAnalysis,
    userNotes: string = ''
): Promise<string> {
    const useMock = process.env.USE_MOCK_GLM === 'true' ||
        !process.env.GLM_API_URL ||
        !process.env.GLM_API_KEY;

    if (useMock) {
        console.log('Using mock GLM response');
        return generateMockVastuReport(floorPlanAnalysis, userNotes);
    }

    try {
        const userMessage = formatUserMessage(floorPlanAnalysis, userNotes);

        const response = await fetch(process.env.GLM_API_URL!, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.GLM_API_KEY}`,
            },
            body: JSON.stringify({
                model: 'glm-4.7',
                messages: [
                    { role: 'system', content: VASTU_SYSTEM_PROMPT },
                    { role: 'user', content: userMessage },
                ],
                temperature: 0.7,
                max_tokens: 4000,
            }),
        });

        if (!response.ok) {
            throw new Error(`GLM API error: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('GLM API error:', error);
        // Fallback to mock if API fails
        return generateMockVastuReport(floorPlanAnalysis, userNotes);
    }
}

/**
 * Formats floor plan analysis into a user message for GLM
 */
function formatUserMessage(analysis: FloorPlanAnalysis, userNotes: string): string {
    return `Please analyze this floor plan according to Vastu Shastra principles.

## Floor Plan Analysis Data

**North Direction**: ${analysis.north_assumed} (as indicated by user)
**Plot Shape**: ${analysis.plot_shape || 'Not specified'}
**Compass Visible in Image**: ${analysis.compass_visible ? 'Yes' : 'No'}

### Rooms Layout
${analysis.rooms.map(r => `- **${r.name}**: ${r.direction}${r.notes ? ` (${r.notes})` : ''}`).join('\n')}

### Key Areas
- **Main Entrance**: ${analysis.entrance ? `${analysis.entrance.direction} (${analysis.entrance.type || 'main'})` : 'Not identified'}
- **Kitchen**: ${analysis.kitchen?.direction || 'Not identified'}
- **Toilets**: ${analysis.toilets ? `${analysis.toilets.count} toilet(s) in ${analysis.toilets.directions.join(', ')}` : 'Not identified'}
- **Staircase**: ${analysis.staircase ? `${analysis.staircase.direction} (${analysis.staircase.type || 'internal'})` : 'Not identified'}
- **Balconies**: ${analysis.balconies ? `${analysis.balconies.count} in ${analysis.balconies.directions.join(', ')}` : 'Not identified'}

### Center Area (Brahmasthan)
${analysis.center_area || 'Not specified'}

### Open Spaces
${analysis.open_spaces?.join(', ') || 'None identified'}

### Additional Notes from Image Analysis
${analysis.notes || 'None'}

${userNotes ? `### User's Specific Concerns\n${userNotes}` : ''}

Please provide a comprehensive Vastu analysis following the specified format.`;
}

/**
 * Generates a mock Vastu report for testing
 */
function generateMockVastuReport(analysis: FloorPlanAnalysis, userNotes: string): string {
    const rooms = analysis.rooms;
    const hasNEToilet = analysis.toilets?.directions.some(d =>
        d.toLowerCase().includes('north-east') || d.toLowerCase().includes('ne')
    );
    const hasSEKitchen = analysis.kitchen?.direction?.toLowerCase().includes('south-east');
    const hasSWBedroom = rooms.some(r =>
        r.name.toLowerCase().includes('master') &&
        r.direction.toLowerCase().includes('south-west')
    );

    // Calculate score based on analysis
    let score = 6;
    if (hasSEKitchen) score += 1;
    if (hasSWBedroom) score += 1;
    if (hasNEToilet) score -= 2;
    if (analysis.entrance?.direction?.toLowerCase().includes('north')) score += 1;

    score = Math.max(1, Math.min(10, score));

    return `# Vastu Analysis Report

## 1. Overall Vastu Score: ${score}/10

This floor plan shows ${score >= 7 ? 'good' : score >= 5 ? 'moderate' : 'concerning'} adherence to Vastu principles. ${score >= 7 ? 'The layout follows many traditional guidelines.' : 'Several areas could benefit from Vastu corrections.'}

## 2. Assumptions Made

- North direction is assumed to be "${analysis.north_assumed}" as indicated by the user
- ${analysis.compass_visible ? 'Compass was visible in the image for reference' : 'No compass was visible, relying on user input for orientation'}
- Room dimensions are estimated based on visual proportions
${analysis.notes ? `- ${analysis.notes}` : ''}

## 3. Room-wise Analysis

${rooms.map(room => {
        const status = getVastuStatus(room.name, room.direction);
        return `### ${room.name} - ${room.direction}
**Status**: ${status.status}

${status.analysis}
`;
    }).join('\n')}

${analysis.entrance ? `### Main Entrance - ${analysis.entrance.direction}
**Status**: ${analysis.entrance.direction.toLowerCase().includes('north') || analysis.entrance.direction.toLowerCase().includes('east') ? 'Excellent' : 'Concerning'}

${getEntranceAnalysis(analysis.entrance.direction)}
` : ''}

${analysis.kitchen ? `### Kitchen - ${analysis.kitchen.direction}
**Status**: ${hasSEKitchen ? 'Excellent' : 'Concerning'}

${hasSEKitchen ?
                'The kitchen is ideally placed in the South-East (Agni corner), the zone of fire element. This placement supports good health and prosperity.' :
                `Kitchen in ${analysis.kitchen.direction} is not ideal. South-East is the preferred direction for the kitchen as it represents the fire element (Agni).`}
` : ''}

## 4. Major Vastu Defects (Top 5)

${hasNEToilet ? `### Defect 1: Toilet in North-East
- **Severity**: High
- **Impact**: North-East is the sacred Ishan corner, representing water element and spiritual energy. A toilet here can block positive cosmic energies and may affect the overall prosperity and health of residents.

` : ''}### Defect ${hasNEToilet ? '2' : '1'}: ${!hasSEKitchen && analysis.kitchen ? 'Kitchen Placement' : 'Center Area Usage'}
- **Severity**: Medium
- **Impact**: ${!hasSEKitchen && analysis.kitchen ?
            `Kitchen in ${analysis.kitchen.direction} may cause digestive issues and financial fluctuations.` :
            'The center (Brahmasthan) should ideally be kept open for cosmic energy flow.'}

### Defect ${hasNEToilet ? '3' : '2'}: Staircase Position
- **Severity**: ${analysis.staircase?.direction?.toLowerCase().includes('north-east') ? 'High' : 'Low'}
- **Impact**: ${analysis.staircase ?
            `Staircase in ${analysis.staircase.direction}. Ideal placement is South, West, or South-West.` :
            'Unable to assess staircase position.'}

## 5. Practical Remedies

${hasNEToilet ? `### For North-East Toilet
**Solution**: Keep the toilet door closed at all times. Place a small plant near the toilet entrance. Use light colors (white, cream) inside. Consider installing a full-length mirror on the outside of the toilet door.
**Type**: Placement

` : ''}${!hasSEKitchen && analysis.kitchen ? `### For Kitchen Placement
**Solution**: Ensure the cook faces East while cooking. Place the stove in the South-East corner of the kitchen. Use red or orange accents in the kitchen to strengthen the fire element. Keep a bowl of sea salt in the kitchen.
**Type**: Placement

` : ''}### For General Energy Enhancement
**Solution**: Keep the center of the home clutter-free. Place a small fountain or water feature in the North-East corner. Use bright lights in the South-East. Keep the North-East area clean and sacred.
**Type**: Element

### For Entrance Enhancement
**Solution**: ${analysis.entrance?.direction?.toLowerCase().includes('south') ?
            'Place a bright light above the entrance. Use a nameplate on the right side. Keep a few green plants near the entrance.' :
            'Keep the entrance well-lit and clutter-free. Place auspicious symbols near the door.'}
**Type**: Placement

## 6. Layout Improvement Suggestions

- ${!hasSWBedroom ? 'Consider using the South-West room as the master bedroom for stability and authority' : 'Master bedroom placement is ideal'}
- Keep the North-East corner as clean and open as possible
- ${analysis.center_area ? 'Ensure the center remains open and light' : 'Keep the Brahmasthan (center) free from heavy furniture'}
- Place water elements (aquarium, fountain) in the North or North-East
- Use copper or brass elements in the South-East kitchen area
- Ensure good ventilation in all rooms, especially East and North facing windows

${userNotes ? `
### Addressing Your Specific Concerns
Based on your notes: "${userNotes}"
- Consider the specific room usage patterns in relation to Vastu zones
- Small adjustments in furniture placement can make significant improvements
- Color therapy can be used to balance directional energies
` : ''}

## 7. Disclaimer

This analysis is based on traditional Vastu Shastra principles and the floor plan information provided. The assessment is generated using AI interpretation and should be considered as general guidance only. Individual results may vary based on exact measurements, surrounding environment, and other factors not visible in the floor plan.

For major structural changes or purchases, please consult a qualified Vastu expert in person who can assess the property physically. This report is for informational and educational purposes only.

---
*Report generated by Vastu AI | Based on traditional Vastu Shastra principles*`;
}

/**
 * Get Vastu status and analysis for a room
 */
function getVastuStatus(roomName: string, direction: string): { status: string; analysis: string } {
    const name = roomName.toLowerCase();
    const dir = direction.toLowerCase();

    if (name.includes('master') || name.includes('bedroom')) {
        if (dir.includes('south-west') || dir.includes('sw')) {
            return {
                status: 'Excellent',
                analysis: 'Master bedroom in South-West is ideal according to Vastu. This direction provides stability, strength, and authority to the head of the family.'
            };
        } else if (dir.includes('north-east') || dir.includes('ne')) {
            return {
                status: 'Problematic',
                analysis: 'Bedroom in North-East is not recommended. This sacred corner should be kept light and open for positive energy flow.'
            };
        }
        return {
            status: 'Neutral',
            analysis: `Bedroom in ${direction}. While not problematic, South-West placement would be more beneficial for the master bedroom.`
        };
    }

    if (name.includes('living')) {
        if (dir.includes('north') || dir.includes('east')) {
            return {
                status: 'Excellent',
                analysis: 'Living room in North/East zone is excellent for social interactions and positive energy. This promotes harmony and prosperity.'
            };
        }
        return {
            status: 'Good',
            analysis: `Living room in ${direction} is acceptable. Ensure good lighting and keep the space clutter-free.`
        };
    }

    if (name.includes('kitchen')) {
        if (dir.includes('south-east') || dir.includes('se')) {
            return {
                status: 'Excellent',
                analysis: 'Kitchen in South-East (Agni corner) is perfect. This is the fire element zone, ideal for cooking activities.'
            };
        }
        return {
            status: 'Concerning',
            analysis: `Kitchen in ${direction} needs Vastu remedies. The ideal placement is South-East. Use fire element colors and ensure proper ventilation.`
        };
    }

    return {
        status: 'Neutral',
        analysis: `${roomName} in ${direction}. Review specific Vastu guidelines for this type of room.`
    };
}

/**
 * Get entrance analysis
 */
function getEntranceAnalysis(direction: string): string {
    const dir = direction.toLowerCase();

    if (dir.includes('north-east') || dir.includes('ne') || dir.includes('ishan')) {
        return 'North-East entrance (Ishan door) is considered most auspicious. It brings prosperity, positive energy, and spiritual growth to the household.';
    }
    if (dir.includes('north')) {
        return 'North-facing entrance is excellent for career growth and financial prosperity. Keep this entrance well-lit and clutter-free.';
    }
    if (dir.includes('east')) {
        return 'East-facing entrance allows morning sun energy, promoting health and vitality. This is an auspicious direction for main doors.';
    }
    if (dir.includes('south')) {
        return 'South-facing entrance needs Vastu remedies. Consider placing a Vastu pyramid or bright lights. Keep the entrance area clean and well-maintained.';
    }
    if (dir.includes('west')) {
        return 'West entrance is acceptable but not ideal. Ensure the door opens inward and is well-maintained.';
    }

    return `Entrance in ${direction}. Consult specific Vastu guidelines for this orientation.`;
}
