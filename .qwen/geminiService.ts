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

    const analysisPrompt = `You are an expert AI creative director for a professional photoshoot. Your task is to analyze the provided scene image and generate three specific, distinct, and creative photoshoot prompts for placing a person into it.

    First, silently analyze the image. Identify:
    - Key objects and elements in the scene
    - Overall mood and atmosphere
    - Lighting conditions and time of day
    - Color palette and textures
    - Potential focal points and composition opportunities

    Based on this analysis, generate exactly three detailed prompts using these specific shot types:
    
    1. **Closeup Portrait Shot**: 
       - Tight framing focusing on face and shoulders
       - Subject looking directly at the camera
       - Pose and expression matching the scene's mood
       - Detailed description of facial lighting and background blur

    2. **Medium Close-up Action Shot**: 
       - Framing from chest or waist up
       - Subject interacting naturally with a scene element
       - Clear description of the interaction and body language
       - Specific details about how the ${outfitStyle} outfit complements the scene

    3. **Knees-Up Environmental Shot**: 
       - Framed from just above the knees up
       - Balance between subject and environment
       - Clear facial features and likeness preservation
       - Detailed description of how the subject fits into the scene context

    For each prompt, include:
    - Specific camera angle and lens type (e.g., "shot with an 85mm lens")
    - Detailed lighting description (e.g., "soft golden hour lighting from the left")
    - Precise pose and action instructions
    - Specific outfit details matching the ${outfitStyle} style
    - Composition elements that enhance the scene's mood

    Your output MUST be a valid JSON array of three detailed strings, one for each shot type. Do not include your analysis in the final JSON output.

    Example: [
      "A photorealistic close-up portrait of the person with a warm, confident smile, looking directly at the camera. The face is softly lit by golden hour light coming from camera left, creating gentle shadows on the right side. The turquoise door is softly blurred in the background with a shallow depth of field. Shot with an 85mm lens, f/1.4, creating a creamy bokeh effect. The person wears a cozy ${outfitStyle} sweater that complements the historic European alley setting.",
      "A medium close-up shot of the person from the waist up, leaning casually against the white brick wall next to the 'HAIRDRESSER' sign. The person's hands are in the pockets of a stylish ${outfitStyle} jacket. The lighting matches the ambient morning light in the alley, with soft shadows. Shot with a 50mm lens at f/2.8, capturing both the person and the vintage signage in focus. The pose is relaxed yet engaged with the environment.",
      "A knees-up environmental shot of the person walking confidently on the cobblestone street. The frame starts just above their knees, showing the ${outfitStyle} outfit details while capturing the charming European alley background. Facial features are sharp and clearly recognizable with natural skin tones. The lighting is consistent with the morning hour, creating realistic shadows. Shot with a 35mm lens at f/4, providing depth while keeping the person as the primary subject."
    ]`;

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
            `A photorealistic close-up portrait of the person with a pleasant expression, looking directly at the camera. The face is well-lit with soft lighting that matches the scene's ambiance. The background is gently blurred to draw attention to the subject. Shot with an 85mm lens at f/1.8, creating a professional portrait quality. The person wears a simple, ${outfitStyle} top that complements the scene without distracting from the face.`,
            `A medium close-up shot of the person from the waist up, standing naturally in the scene and looking at the camera with an engaging expression. The lighting matches the scene's natural illumination with appropriate shadows. Shot with a 50mm lens at f/2.8, capturing both the person and key scene elements in focus. The person wears a well-fitted ${outfitStyle} outfit that harmonizes with the environment.`,
            `A knees-up environmental shot of the person positioned in the scene with a natural, confident pose. The frame starts just above the knees, showing the full context of the ${outfitStyle} outfit while maintaining clear facial features and likeness. The lighting is consistent with the scene's natural illumination, creating realistic depth and shadows. Shot with a 35mm lens at f/4, balancing the subject and background elements. Facial clarity and recognizable features are the highest priority.`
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
            // Enhanced prompt following Nano Banana best practices
            const fullPrompt = `You are an expert AI image compositor specializing in professional photoshoot editing. Your task is to seamlessly composite the person from the reference portrait into the scene image following the creative direction provided.

IMPORTANT INSTRUCTIONS - FOLLOW EXACTLY:
1. The first image is the background SCENE.
2. The second image is the reference PERSON (portrait) that must be placed into the scene.
3. Follow this creative direction EXACTLY: "${prompt}"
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