import { GoogleGenAI, Modality, Type } from "@google/genai";
import { generateEditedImageWithSeedream } from "./seedreamService";
import { ShotType } from "../types";

// The API key is sourced from an environment variable, as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper functions for shot type descriptions
const getShotTypeDescription = (shotType: ShotType): string => {
  switch (shotType) {
    case ShotType.CLOSEUP:
      return "closeup portrait";
    case ShotType.MEDIUM:
      return "medium close-up action";
    case ShotType.ENVIRONMENTAL:
      return "knees-up environmental";
    default:
      return "medium close-up";
  }
};

const getShotTypeRequirements = (shotType: ShotType): string => {
  switch (shotType) {
    case ShotType.CLOSEUP:
      return `**Closeup Portrait Shot**:
           - Tight framing focusing on face and shoulders
           - Subject looking directly at the camera
           - Pose and expression matching the scene's mood
           - Detailed description of facial lighting and background blur
           - Specific details about how the outfit complements the scene`;
    case ShotType.MEDIUM:
      return `**Medium Close-up Action Shot**:
           - Framing from chest or waist up
           - Subject interacting naturally with a scene element
           - Clear description of the interaction and body language
           - Specific details about how the outfit complements the scene`;
    case ShotType.ENVIRONMENTAL:
      return `**Knees-Up Environmental Shot**:
           - Framed from just above the knees up
           - Balance between subject and environment
           - Clear facial features and likeness preservation
           - Detailed description of how the subject fits into the scene context
           - Specific details about how the outfit complements the scene`;
    default:
      return getShotTypeRequirements(ShotType.MEDIUM);
  }
};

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
 * Step 1: Analyze the scene and generate creative prompt for the specific shot type.
 */
async function generatePromptForScene(sceneImage: string, outfitStyle: string, shotType: ShotType): Promise<string> {
    const model = 'gemini-2.5-flash';
    const sceneImageData = processDataUrl(sceneImage);

    // Check if outfitStyle is actually a custom image (data URL)
    const isCustomOutfit = outfitStyle.startsWith('data:');
    
    let analysisPrompt;
    if (isCustomOutfit) {
        // For custom outfit images, we need to analyze the outfit in the image
        const outfitImageData = processDataUrl(outfitStyle);
        
        analysisPrompt = `You are an expert AI creative director for a professional photoshoot. Your task is to analyze the provided scene image and the outfit image, then generate three specific, distinct, and creative photoshoot prompts for placing a person wearing that outfit into the scene.

        First, silently analyze both images:
        
        Scene Image Analysis:
        - Key objects and elements in the scene
        - Overall mood and atmosphere
        - Lighting conditions and time of day
        - Color palette and textures
        - Potential focal points and composition opportunities
        
        Outfit Image Analysis:
        - Type of outfit and its characteristics
        - Colors, patterns, and textures
        - Style and formality level
        - How it might complement or contrast with the scene

        Based on this analysis, generate exactly one detailed prompt for the ${getShotTypeDescription(shotType)} shot type:

        ${getShotTypeRequirements(shotType)}

        For the prompt, include:
        - Specific camera angle and lens type (e.g., "shot with an ${shotType} lens")
        - Detailed lighting description (e.g., "soft golden hour lighting from the left")
        - Precise pose and action instructions
        - Specific outfit details matching the analyzed outfit
        - Composition elements that enhance the scene's mood

        Your output MUST be a single detailed string for the ${getShotTypeDescription(shotType)} shot type. Do not include your analysis in the final output.`;
    } else {
        // For predefined outfit styles
        analysisPrompt = `You are an expert AI creative director for a professional photoshoot. Your task is to analyze the provided scene image and generate one specific, creative photoshoot prompt for placing a person into it.

        First, silently analyze the image. Identify:
        - Key objects and elements in the scene
        - Overall mood and atmosphere
        - Lighting conditions and time of day
        - Color palette and textures
        - Potential focal points and composition opportunities

        Based on this analysis, generate exactly one detailed prompt for the ${getShotTypeDescription(shotType)} shot type:

        ${getShotTypeRequirements(shotType)}

        For the prompt, include:
        - Specific camera angle and lens type (e.g., "shot with an ${shotType} lens")
        - Detailed lighting description (e.g., "soft golden hour lighting from the left")
        - Precise pose and action instructions
        - Specific outfit details matching the ${outfitStyle} style
        - Composition elements that enhance the scene's mood

        Your output MUST be a single detailed string for the ${getShotTypeDescription(shotType)} shot type. Do not include your analysis in the final output.`;
    }

    try {
        const contents: any = {
            parts: [
                { inlineData: { data: sceneImageData.data, mimeType: sceneImageData.mimeType } }
            ]
        };
        
        // Add outfit image if it's a custom outfit
        if (isCustomOutfit) {
            const outfitImageData = processDataUrl(outfitStyle);
            contents.parts.push(
                { inlineData: { data: outfitImageData.data, mimeType: outfitImageData.mimeType } }
            );
        }
        
        contents.parts.push({ text: analysisPrompt });

        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                responseMimeType: "text/plain"
            }
        });

        const prompt = response.text.trim();

        if (!prompt || prompt.length < 10) {
            throw new Error("AI failed to generate a creative prompt.");
        }

        return prompt;

    } catch(error) {
        console.error("Error generating prompts:", error);
        // Fallback to generic prompt based on shot type
        if (isCustomOutfit) {
            switch (shotType) {
                case ShotType.CLOSEUP:
                    return `A photorealistic close-up portrait of the person with a pleasant expression, looking directly at the camera. The face is well-lit with soft lighting that matches the scene's ambiance. The background is gently blurred to draw attention to the subject. Shot with an 85mm lens at f/1.8, creating a professional portrait quality. The person wears the provided outfit that complements the scene without distracting from the face.`;
                case ShotType.MEDIUM:
                    return `A medium close-up shot of the person from the waist up, standing naturally in the scene and looking at the camera with an engaging expression. The lighting matches the scene's natural illumination with appropriate shadows. Shot with a 50mm lens at f/2.8, capturing both the person and key scene elements in focus. The person wears the provided outfit that harmonizes with the environment.`;
                case ShotType.ENVIRONMENTAL:
                    return `A knees-up environmental shot of the person positioned in the scene with a natural, confident pose. The frame starts just above the knees, showing the full context of the provided outfit while maintaining clear facial features and likeness. The lighting is consistent with the scene's natural illumination, creating realistic depth and shadows. Shot with a 35mm lens at f/4, balancing the subject and background elements. Facial clarity and recognizable features are the highest priority.`;
                default:
                    return `A medium close-up shot of the person from the waist up, standing naturally in the scene and looking at the camera with an engaging expression. The lighting matches the scene's natural illumination with appropriate shadows. Shot with a 50mm lens at f/2.8, capturing both the person and key scene elements in focus. The person wears the provided outfit that harmonizes with the environment.`;
            }
        } else {
            switch (shotType) {
                case ShotType.CLOSEUP:
                    return `A photorealistic close-up portrait of the person with a pleasant expression, looking directly at the camera. The face is well-lit with soft lighting that matches the scene's ambiance. The background is gently blurred to draw attention to the subject. Shot with an 85mm lens at f/1.8, creating a professional portrait quality. The person wears a simple, ${outfitStyle} top that complements the scene without distracting from the face.`;
                case ShotType.MEDIUM:
                    return `A medium close-up shot of the person from the waist up, standing naturally in the scene and looking at the camera with an engaging expression. The lighting matches the scene's natural illumination with appropriate shadows. Shot with a 50mm lens at f/2.8, capturing both the person and key scene elements in focus. The person wears a well-fitted ${outfitStyle} outfit that harmonizes with the environment.`;
                case ShotType.ENVIRONMENTAL:
                    return `A knees-up environmental shot of the person positioned in the scene with a natural, confident pose. The frame starts just above the knees, showing the full context of the ${outfitStyle} outfit while maintaining clear facial features and likeness. The lighting is consistent with the scene's natural illumination, creating realistic depth and shadows. Shot with a 35mm lens at f/4, balancing the subject and background elements. Facial clarity and recognizable features are the highest priority.`;
                default:
                    return `A medium close-up shot of the person from the waist up, standing naturally in the scene and looking at the camera with an engaging expression. The lighting matches the scene's natural illumination with appropriate shadows. Shot with a 50mm lens at f/2.8, capturing both the person and key scene elements in focus. The person wears a well-fitted ${outfitStyle} outfit that harmonizes with the environment.`;
            }
        }
    }
}


/**
 * Step 2: Generate image based on the scene, user, and a specific creative prompt.
 */
export const generateEditedImage = async (
    sceneImage: string,
    userImage: string,
    outfitStyle: string,
    apiProvider: 'gemini' | 'seedream' = 'seedream',
    shotTypes: ShotType[] = [ShotType.MEDIUM]
): Promise<string[]> => {
    // Check API provider and route accordingly
    if (apiProvider === 'seedream') {
        const seedreamApiKey = process.env.SEEDREAM_API_KEY;
        if (seedreamApiKey) {
            console.log("Using Seedream API for image generation");
            return await generateEditedImageWithSeedream(sceneImage, userImage, outfitStyle, seedreamApiKey, shotTypes);
        } else {
            throw new Error("Seedream API key not found. Please add SEEDREAM_API_KEY to your environment variables.");
        }
    }

    // Use Gemini API (original implementation)
    console.log("Using Gemini API for image generation");

    // Generate images for all selected shot types
    const results: string[] = [];

    for (const shotType of shotTypes) {
        try {
            // Step 1: Generate creative prompt based on the scene and shot type
            const creativePrompt = await generatePromptForScene(sceneImage, outfitStyle, shotType);

            if (!creativePrompt) {
                console.warn(`Could not generate creative prompt for shot type: ${shotType}`);
                continue;
            }

            const imageModel = 'gemini-2.5-flash-image-preview';
            const sceneImageData = processDataUrl(sceneImage);
            const userImageData = processDataUrl(userImage);

            // Check if outfitStyle is actually a custom image (data URL)
            const isCustomOutfit = outfitStyle.startsWith('data:');

            // Enhanced prompt following Nano Banana best practices
            let fullPrompt;
            if (isCustomOutfit) {
                fullPrompt = `You are an expert AI image compositor specializing in professional photoshoot editing. Your task is to seamlessly composite the person from the reference portrait into the scene image following the creative direction provided.

IMPORTANT INSTRUCTIONS - FOLLOW EXACTLY:
1. The first image is the background SCENE.
2. The second image is the reference PERSON (portrait) that must be placed into the scene.
3. The third image is the OUTFIT that the person should be wearing in the final composition.
4. Follow this creative direction EXACTLY: "${creativePrompt}"
5. CRITICAL: Maintain the facial features, likeness, and identity of the reference person at all costs.
6. Blend the person naturally with the scene's lighting, shadows, and color palette.
7. Ensure the person is wearing the outfit from the third image in a realistic way.
8. Ensure realistic depth and perspective matching the scene.
9. Pay special attention to details like hair strands, fabric texture, and skin tones.
10. The final result MUST be a photorealistic photograph without any visible compositing artifacts.
11. Output ONLY the final composed image without any text, borders, or watermarks.

Enhanced Composition Guidelines:
- Match the scene's color temperature, lighting direction, and quality precisely
- Ensure proper shadow placement and intensity for realistic integration
- Adjust the person's scale and perspective to match the scene's depth
- Blend the outfit naturally with the scene environment
- Preserve all facial details, expressions, and skin characteristics from the reference portrait
- Ensure the composition looks like it was photographed in-camera by a professional
- Pay special attention to the provided outfit as specified in the prompt

Technical Quality Requirements:
- Photorealistic quality with sharp focus on the subject
- Proper depth of field matching the scene's lens characteristics
- Accurate color grading and white balance
- Realistic motion blur if implied by the action
- Natural skin tones and texture preservation
- Consistent lighting across all elements in the scene

The output must be a single, seamlessly composited image that looks professionally photographed.`;
            } else {
                fullPrompt = `You are an expert AI image compositor specializing in professional photoshoot editing. Your task is to seamlessly composite the person from the reference portrait into the scene image following the creative direction provided.

IMPORTANT INSTRUCTIONS - FOLLOW EXACTLY:
1. The first image is the background SCENE.
2. The second image is the reference PERSON (portrait) that must be placed into the scene.
3. Follow this creative direction EXACTLY: "${creativePrompt}"
4. CRITICAL: Maintain the facial features, likeness, and identity of the reference person at all costs.
5. Blend the person naturally with the scene's lighting, shadows, and color palette.
6. Ensure realistic depth and perspective matching the scene.
7. Pay special attention to details like hair strands, fabric texture, and skin tones.
8. The final result MUST be a photorealistic photograph without any visible compositing artifacts.
9. Output ONLY the final composed image without any text, borders, or watermarks.

Enhanced Composition Guidelines:
- Match the scene's color temperature, lighting direction, and quality precisely
- Ensure proper shadow placement and intensity for realistic integration
- Adjust the person's scale and perspective to match the scene's depth
- Blend the person's clothing naturally with the scene environment
- Preserve all facial details, expressions, and skin characteristics from the reference portrait
- Ensure the composition looks like it was photographed in-camera by a professional
- Pay special attention to the ${outfitStyle} outfit style as specified in the prompt

Technical Quality Requirements:
- Photorealistic quality with sharp focus on the subject
- Proper depth of field matching the scene's lens characteristics
- Accurate color grading and white balance
- Realistic motion blur if implied by the action
- Natural skin tones and texture preservation
- Consistent lighting across all elements in the scene

The output must be a single, seamlessly composited image that looks professionally photographed.`;
            }

            const contents: any = {
                parts: [
                    { inlineData: { data: sceneImageData.data, mimeType: sceneImageData.mimeType } },
                    { inlineData: { data: userImageData.data, mimeType: userImageData.mimeType } }
                ]
            };

            // Add outfit image if it's a custom outfit
            if (isCustomOutfit) {
                const outfitImageData = processDataUrl(outfitStyle);
                contents.parts.push(
                    { inlineData: { data: outfitImageData.data, mimeType: outfitImageData.mimeType } }
                );
            }

            contents.parts.push({ text: fullPrompt });

            const response = await ai.models.generateContent({
                model: imageModel,
                contents,
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);

            if (imagePart?.inlineData) {
                const base64ImageBytes: string = imagePart.inlineData.data;
                const mimeType = imagePart.inlineData.mimeType || 'image/png';
                results.push(`data:${mimeType};base64,${base64ImageBytes}`);
            } else {
                console.warn(`No image returned for shot type: ${shotType}`);
            }

        } catch (error) {
            console.error(`Error generating image for shot type ${shotType}:`, error);
            // Continue with other shot types instead of failing completely
        }
    }

    if (results.length === 0) {
        throw new Error("Failed to generate any images. Please try again with different images.");
    }

    return results;
};