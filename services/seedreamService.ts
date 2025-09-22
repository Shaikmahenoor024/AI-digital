
import { GoogleGenAI, Type } from "@google/genai";
import { ShotType } from "../types";
interface SeedreamEditRequest {
  model: string;
  callBackUrl?: string;
  input: {
    prompt: string;
    image_urls: string[];
    image_size?: string;
    image_resolution?: string;
    max_images?: number;
    seed?: number;
  };
}

interface SeedreamEditResponse {
  code: number;
  message: string;
  data: {
    taskId: string;
  };
}

interface SeedreamTaskResult {
  code: number;
  message: string;
  data: {
    taskId: string;
    model: string;
    state: string;
    param: string;
    resultJson: string;
    failCode?: string;
    failMsg?: string;
    completeTime: number;
    createTime: number;
    updateTime: number;
  };
}

interface FileUploadResponse {
  success: boolean;
  code: number;
  msg: string;
  data: {
    success: boolean;
    fileName: string;
    filePath: string;
    downloadUrl: string;
    fileSize: number;
    mimeType: string;
    uploadedAt: string;
  };
}

// Helper to upload image to Kie.ai's file upload service
const uploadImageAndGetUrl = async (base64Image: string, apiKey: string): Promise<string> => {
  try {
    // Extract mime type and base64 data from data URL
    const mimeType = base64Image.match(/^data:(.+);base64,/)?.[1] || 'image/png';
    const base64Data = base64Image.replace(/^data:.+;base64,/, '');

    console.log("Uploading image with mime type:", mimeType);

    // Prepare request payload for base64 upload
    const requestBody = {
      base64Data: base64Image, // Keep the full data URL
      uploadPath: "seedream-images"
    };

    console.log("Upload request body:", JSON.stringify(requestBody, null, 2));

    // Upload to Kie.ai's file service
    const uploadResponse = await fetch("https://kieai.redpandaai.co/api/file-base64-upload", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    console.log("Upload response status:", uploadResponse.status);

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.error("Upload error response:", errorText);
      throw new Error(`Image upload failed: ${uploadResponse.status} - ${errorText}`);
    }

    const uploadResult: FileUploadResponse = await uploadResponse.json();
    console.log("Upload result:", JSON.stringify(uploadResult, null, 2));

    if (uploadResult.code !== 200) {
      throw new Error(`Image upload failed: ${uploadResult.msg}`);
    }

    return uploadResult.data.downloadUrl;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw new Error(`Failed to upload image: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Helper to check task status
const checkTaskStatus = async (taskId: string, apiKey: string): Promise<SeedreamTaskResult> => {
  const endpoint = `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to check task status: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  console.log(`Task ${taskId} status:`, result);
  return result;
};

// Helper functions for shot type descriptions (same as in geminiService)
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

/**
 * Generate creative prompt for scene analysis (using Gemini's approach)
 * This uses the same sophisticated prompt generation as Gemini for consistency
 */

const generateSeedreamPrompt = async (sceneImage: string, outfitStyle: string, apiKey: string, shotType: ShotType): Promise<string> => {
  try {
    // Use Gemini for scene analysis to create detailed prompts
    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';

    // Extract base64 data from scene image
    const processDataUrl = (dataUrl: string): { mimeType: string; data: string } => {
      const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
      if (!match) {
        throw new Error("Invalid data URL format");
      }
      return { mimeType: match[1], data: match[2] };
    };

    const sceneImageData = processDataUrl(sceneImage);
    
    // Check if outfitStyle is actually a custom image (data URL)
    const isCustomOutfit = outfitStyle.startsWith('data:');

    let analysisPrompt;
    if (isCustomOutfit) {
        analysisPrompt = `You are an expert AI creative director for a professional photoshoot. Your task is to analyze the provided scene image and generate one specific, creative photoshoot prompt for placing a person into it. The person should be wearing the outfit shown in the reference outfit image.

        First, silently analyze the images. Identify:
        - Key objects and elements in the scene
        - Overall mood and atmosphere
        - Lighting conditions and time of day
        - Color palette and textures
        - Potential focal points and composition opportunities
        - Style and characteristics of the outfit in the reference image

        Based on this analysis, generate exactly one detailed prompt for the ${getShotTypeDescription(shotType)} shot type:

        ${getShotTypeRequirements(shotType)}

        For the prompt, include:
        - Specific camera angle and lens type (e.g., "shot with an ${shotType} lens")
        - Detailed lighting description (e.g., "soft golden hour lighting from the left")
        - Precise pose and action instructions
        - Specific outfit details matching the reference outfit
        - Composition elements that enhance the scene's mood

        Your output MUST be a single detailed string for the ${getShotTypeDescription(shotType)} shot type. Do not include your analysis in the final output.`;
    } else {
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
    console.error("Error generating prompts with Gemini:", error);
    // Check if outfitStyle is actually a custom image (data URL)
    const isCustomOutfit = outfitStyle.startsWith('data:');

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
};

/**
 * Generate edited image using Kie.ai Seedream API with single prompt for specific shot type
 * @param sceneImage Base64 encoded scene image
 * @param userImage Base64 encoded user portrait
 * @param outfitStyle The selected outfit style or custom outfit image
 * @param apiKey Your Kie.ai API key
 * @param shotTypes The selected shot types
 * @returns Array of base64 encoded generated images
 */
export const generateEditedImageWithSeedream = async (
  sceneImage: string,
  userImage: string,
  outfitStyle: string,
  apiKey: string,
  shotTypes: ShotType[] = [ShotType.MEDIUM]
): Promise<string[]> => {
  try {
    // Upload images to get URLs (only once for all shot types)
    console.log("Uploading images to Kie.ai...");
    const sceneImageUrl = await uploadImageAndGetUrl(sceneImage, apiKey);
    const userImageUrl = await uploadImageAndGetUrl(userImage, apiKey);

    // Check if outfitStyle is actually a custom image (data URL)
    const isCustomOutfit = outfitStyle.startsWith('data:');
    let outfitImageUrl: string | null = null;

    // Upload custom outfit image if provided
    if (isCustomOutfit) {
        outfitImageUrl = await uploadImageAndGetUrl(outfitStyle, apiKey);
    }

    // Get Gemini API key for scene analysis
    const geminiApiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
      throw new Error("Gemini API key is required for scene analysis in Seedream mode");
    }

    // Create tasks for all selected shot types
    const tasks: Promise<{ shotType: ShotType; taskId: string }>[] = [];

    for (const shotType of shotTypes) {
      const taskPromise = (async () => {
        try {
          // Generate prompt for this specific shot type
          const prompt = await generateSeedreamPrompt(sceneImage, outfitStyle, geminiApiKey, shotType);

          // Prepare request payload
          const requestBody: SeedreamEditRequest = {
            model: "bytedance/seedream-v4-edit",
            input: {
              prompt,
              image_urls: isCustomOutfit && outfitImageUrl
                ? [sceneImageUrl, userImageUrl, outfitImageUrl]
                : [sceneImageUrl, userImageUrl],
              image_size: "square_hd",
              image_resolution: "2K",
              max_images: 1
            }
          };

          // Make API call to Kie.ai Seedream
          console.log(`Making API call to Kie.ai for ${getShotTypeDescription(shotType)} shot...`);

          const response = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${apiKey}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error(`API response error for ${shotType}:`, response.status, errorText);
            throw new Error(`Kie.ai Seedream API error for ${shotType}: ${response.status} - ${errorText}`);
          }

          const responseText = await response.text();
          const data: SeedreamEditResponse = JSON.parse(responseText);

          if (data.code !== 200) {
            throw new Error(`Kie.ai Seedream API error for ${shotType}: ${data.message}`);
          }

          const taskId = data.data.taskId;
          console.log(`Created task for ${getShotTypeDescription(shotType)}: ${taskId}`);

          return { shotType, taskId };

        } catch (error) {
          console.error(`Error creating task for ${shotType}:`, error);
          throw error;
        }
      })();

      tasks.push(taskPromise);
    }

    // Wait for all tasks to be created
    const createdTasks = await Promise.all(tasks);
    console.log(`Created ${createdTasks.length} tasks for shot types:`, createdTasks.map(t => t.shotType));

    // Poll for all task completions
    const results: string[] = [];
    const completedTasks = new Set<string>();
    let attempts = 0;
    const maxAttempts = 60; // Max 10 minutes (10 seconds * 60)

    while (attempts < maxAttempts && completedTasks.size < createdTasks.length) {
      // Wait 10 seconds before checking
      await new Promise(resolve => setTimeout(resolve, 10000));
      attempts++;

      // Check status of all pending tasks
      for (const task of createdTasks) {
        if (completedTasks.has(task.taskId)) {
          continue; // Skip already completed tasks
        }

        try {
          const result = await checkTaskStatus(task.taskId, apiKey);

          if (result.data && result.data.state === "success") {
            // Parse the result URLs
            const resultData = JSON.parse(result.data.resultJson);
            const imageUrls: string[] = resultData.resultUrls || [];

            if (imageUrls.length > 0) {
              // Fetch the first image and convert to base64
              const imageResponse = await fetch(imageUrls[0]);
              if (imageResponse.ok) {
                const blob = await imageResponse.blob();
                const base64Image = await new Promise<string>((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onload = () => resolve(reader.result as string);
                  reader.onerror = reject;
                  reader.readAsDataURL(blob);
                });

                console.log(`Successfully generated image with ${getShotTypeDescription(task.shotType)} shot type`);
                results.push(base64Image);
                completedTasks.add(task.taskId);
              } else {
                console.error(`Failed to fetch image for task ${task.taskId}: ${imageResponse.status}`);
              }
            }
          } else if (result.data && result.data.state === "fail") {
            console.error(`Task ${task.taskId} (${task.shotType}) failed: ${result.data.failMsg || result.message}`);
            completedTasks.add(task.taskId); // Mark as completed (failed)
          }

        } catch (error) {
          console.error(`Error checking status for task ${task.taskId} (${task.shotType}):`, error);
        }
      }

      console.log(`Completed ${completedTasks.size}/${createdTasks.length} tasks. Attempt ${attempts}/${maxAttempts}`);
    }

    if (results.length === 0) {
      throw new Error("Failed to generate any images. All tasks failed or timed out.");
    }

    console.log(`Successfully generated ${results.length} images from ${createdTasks.length} requested shot types`);
    return results;

  } catch (error) {
    console.error("Error generating edited image with Seedream API:", error);
    throw new Error(`Failed to generate edited image with Seedream API: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};