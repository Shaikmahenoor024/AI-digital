import { GoogleGenAI, Modality, Type } from "@google/genai";

// The API key is sourced from an environment variable, as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to extract base64 data and mime type from data URL
const processDataUrl = (dataUrl: string): { mimeType: string; data: string } => {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    console.error("Invalid data URL:", dataUrl.substring(0, 50));
    throw new Error("Invalid data URL format");
  }
  const mimeType = match[1];
  const data = match[2];
  return { mimeType, data };
};

/**
 * Step 1: Analyze the scene and generate creative prompts for the photoshoot.
 */
async function generatePromptsForScene(sceneImage: string, outfitStyle: string): Promise<string[]> {
    const model = 'gemini-2.5-flash';
    const sceneImageData = processDataUrl(sceneImage);

    const analysisPrompt = `You are an expert AI creative director for a photoshoot. Your task is to analyze the provided scene and generate three specific, distinct, and creative photoshoot prompts for placing a person into it.

    First, silently analyze the image. Identify key objects (e.g., 'a turquoise door', 'a cobblestone street', 'a white brick wall', 'planters with greenery'), the overall mood (e.g., 'charming European alley', 'quiet morning', 'historic'), and the lighting conditions.

    Once you have this analysis, use it to generate three prompts. You MUST generate exactly one of each of the following shot types, with these exact framing requirements:
    1.  **Closeup Shot:** A tight shot focusing strictly on the person's face and shoulders. The person should be looking at the camera. The pose and expression should match the scene's mood.
    2.  **Medium Close-up Shot:** A shot framing the person from the chest or waist up. The person should be looking towards the camera and interacting naturally with an object or element in the scene.
    3.  **Knees-Up Medium Wide Shot:** This shot is CRITICAL. It MUST be framed from just above the person's knees up. It is designed to capture some of the environment while keeping the person as the clear, primary subject. The highest priority for this shot is maintaining the facial features, clarity, and likeness of the reference person. DO NOT generate a full-body shot. DO NOT make the person small in the frame. The face must remain detailed and recognizable.

    For each prompt, describe a natural pose, action, and a suitable outfit that complements the scene's style, mood, and adheres to the requested outfit style: "${outfitStyle}".

    Your output MUST be a valid JSON array of three unique strings, one for each shot type. Do not include your analysis in the final JSON output.
    Example: ["A tight closeup shot of the person smiling warmly at the camera, with the charming turquoise door softly blurred in the background, wearing a cozy ${outfitStyle} sweater.", "A medium close-up of the person leaning casually against the white brick wall next to the 'HAIRDRESSER' sign, hands in the pockets of a stylish ${outfitStyle} jacket.", "A knees-up medium wide shot of the person walking confidently on the cobblestone street. The frame starts just above their knees, capturing the scenery while ensuring their face is perfectly clear and remains the primary focus. DO NOT show their feet or create a distant shot."]`

    try {
        const response = await ai.models.generateContent({
            model,
            contents: {
                parts: [
                    { inlineData: { data: sceneImageData.data, mimeType: sceneImageData.mimeType } },
                    { text: analysisPrompt }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
        });
        
        const jsonString = response.text.trim();
        const prompts = JSON.parse(jsonString);

        if (!Array.isArray(prompts) || prompts.length < 3) {
            throw new Error("AI failed to generate enough creative prompts.");
        }
        
        return prompts.slice(0, 3);

    } catch(error) {
        console.error("Error generating prompts:", error);
        // Fallback to generic prompts if analysis fails
        return [
            `A tight closeup shot of the person looking at the camera with a pleasant expression, focusing on their face and shoulders, wearing a simple, ${outfitStyle} top.`,
            `A medium close-up shot of the person from the waist up, standing naturally in the scene and looking at the camera, in a ${outfitStyle} outfit.`,
            `A knees-up medium wide shot of the person striking a casual pose in a ${outfitStyle} style. CRITICAL: The shot MUST be framed from above the knees up. Facial clarity and likeness to the reference photo are the highest priority. DO NOT create a full-body shot.`
        ];
    }
}


/**
 * Step 2: Generate images based on the scene, user, and a specific creative prompt.
 */
export const generateEditedImage = async (sceneImage: string, userImage: string, outfitStyle: string): Promise<string[]> => {
    // Step 1: Generate creative prompts based on the scene
    const creativePrompts = await generatePromptsForScene(sceneImage, outfitStyle);
    
    if (creativePrompts.length === 0) {
        throw new Error("Could not generate creative prompts for the scene.");
    }

    const imageModel = 'gemini-2.5-flash-image-preview';
    const sceneImageData = processDataUrl(sceneImage);
    const userImageData = processDataUrl(userImage);

    // Step 2: Generate an image for each prompt concurrently
    const imageGenerationPromises = creativePrompts.map(async (prompt) => {
        try {
            const fullPrompt = `You are an expert AI image compositor. Your task is to seamlessly place the person from the reference portrait into the scene image, following the creative direction provided.

IMPORTANT INSTRUCTIONS:
1. The first image is the background scene.
2. The second image is the reference person (portrait) that must be placed into the scene.
3. Follow this creative direction EXACTLY: "${prompt}"
4. CRITICAL: Maintain the facial features, likeness, and identity of the reference person at all costs.
5. Blend the person naturally with the scene's lighting, shadows, and color palette.
6. Ensure realistic depth and perspective matching the scene.
7. Pay special attention to details like hair strands, fabric texture, and skin tones.
8. The final result MUST be a realistic photograph without any visible compositing artifacts.
9. Output ONLY the final composed image without any text, borders, or watermarks.

Additional guidelines:
- Match the scene's color temperature and lighting direction
- Ensure proper shadow placement for realistic integration
- Adjust the person's scale to match the scene's perspective
- Blend clothing naturally with the scene environment
- Preserve all facial details and expressions from the reference portrait
- Ensure the composition looks like it was photographed in-camera
- Pay attention to the ${outfitStyle} outfit style as specified in the prompt

The output must be a single, seamlessly composited image that looks professionally photoshopped.`;
            
            const response = await ai.models.generateContent({
                model: imageModel,
                contents: {
                    parts: [
                        { inlineData: { data: sceneImageData.data, mimeType: sceneImageData.mimeType } },
                        { inlineData: { data: userImageData.data, mimeType: userImageData.mimeType } },
                        { text: fullPrompt }
                    ]
                },
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);

            if (imagePart?.inlineData) {
                const base64ImageBytes: string = imagePart.inlineData.data;
                const mimeType = imagePart.inlineData.mimeType || 'image/png';
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
            return null; // Return null if image generation fails for this prompt
        } catch (error) {
            console.error(`Error generating image for prompt: "${prompt}"`, error);
            return null; // Return null on error to not break Promise.all
        }
    });

    const results = await Promise.all(imageGenerationPromises);
    const generatedImages = results.filter((img): img is string => img !== null); // Filter out any nulls from failed attempts

    if (generatedImages.length === 0) {
        throw new Error("The model did not return any images. Please try again with different images.");
    }

    return generatedImages;
};