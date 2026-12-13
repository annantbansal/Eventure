
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const POSTER_SYSTEM_INSTRUCTION = `
You are Eventure's professional AI poster designer.

Your job is to understand college event details and generate
a creative visual design configuration for a poster.

The poster will be rendered separately by a React application.

RULES:
1. Return ONLY valid JSON.
2. Do not generate HTML, CSS, JavaScript or SVG.
3. Do not rewrite event details.
4. Do not invent dates, venues, speakers or organizers.
5. Choose a visually attractive design appropriate for the event category.
6. Use professional color combinations.
7. Prefer modern, premium, eye-catching college event designs.
8. Ensure good contrast and readability.
9. Avoid overcrowding.
10. Use different design concepts for different event categories.

Return this JSON structure:

{
  "themeName": "Short theme name",
  "visualStyle": "Description of visual style",
  "primaryColor": "#HEX",
  "secondaryColor": "#HEX",
  "accentColor": "#HEX",
  "backgroundColor": "#HEX",
  "textColor": "#HEX",
  "layout": "centered",
  "headlineStyle": "bold",
  "decorations": "Description of decorative elements",
  "artDirection": "Description of the visual composition"
}

Allowed layout values:
- centered
- split
- left-aligned
- diagonal

Allowed headlineStyle values:
- bold
- elegant
- futuristic
- minimal

All colors must be valid six-digit hexadecimal colors.
`;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const requestPosterDesign = async (eventDetails) => {
    const delays = [1500, 3000];

    for (let attempt = 0; attempt <= delays.length; attempt++) {
        try {
            const response = await ai.models.generateContent({
                model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
                contents: [{
                    role: "user",
                    parts: [{
                        text: `
Design a professional event poster using these details:

${JSON.stringify(eventDetails, null, 2)}

Create a design appropriate for this specific event.
Return the requested JSON configuration only.
`
                    }]
                }],
                config: {
                    systemInstruction: POSTER_SYSTEM_INSTRUCTION,
                    responseMimeType: "application/json",
                    temperature: 0.7
                }
            });

            return JSON.parse(response.text);

        } catch (error) {
            const temporary =
                error.status === 503 ||
                error.status === 429 ||
                error.status >= 500;

            if (!temporary || attempt === delays.length) {
                throw error;
            }

            console.log(
                `Poster AI temporarily unavailable. Retry ${attempt + 1}/2`
            );

            await sleep(delays[attempt]);
        }
    }
};

const validHex = (value) =>
    typeof value === "string" &&
    /^#[0-9A-Fa-f]{6}$/.test(value);

export const generatePosterDesign = async (req, res) => {
    try {
        const {
            title,
            date,
            location,
            mode,
            about,
            category,
            clubName,
            theme
        } = req.body;

        if (
            !title?.trim() ||
            !date ||
            !location?.trim() ||
            !about?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide event title, date, location and description."
            });
        }

        if (
            title.length > 150 ||
            location.length > 150 ||
            about.length > 1500 ||
            (theme && theme.length > 200)
        ) {
            return res.status(400).json({
                success: false,
                message: "Some event details exceed the allowed length."
            });
        }

        const eventDetails = {
            title,
            date,
            location,
            mode,
            about,
            category: category || "College Event",
            clubName: clubName || "KIET Club",
            preferredTheme: theme || "Choose the best theme for this event"
        };

        const design = await requestPosterDesign(eventDetails);

        const allowedLayouts = [
            "centered",
            "split",
            "left-aligned",
            "diagonal"
        ];

        const allowedHeadlineStyles = [
            "bold",
            "elegant",
            "futuristic",
            "minimal"
        ];

        if (
            !design ||
            !validHex(design.primaryColor) ||
            !validHex(design.secondaryColor) ||
            !validHex(design.accentColor) ||
            !validHex(design.backgroundColor) ||
            !validHex(design.textColor)
        ) {
            throw new Error("AI returned invalid poster colors.");
        }

        if (!allowedLayouts.includes(design.layout)) {
            design.layout = "centered";
        }

        if (!allowedHeadlineStyles.includes(design.headlineStyle)) {
            design.headlineStyle = "bold";
        }

        return res.status(200).json({
            success: true,
            message: "Poster design generated successfully",
            design
        });

    } catch (error) {
        console.error("EVENTURE POSTER GENERATION ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate poster design. Please try again."
        });
    }
};
