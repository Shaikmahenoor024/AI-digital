# Nano Banana Prompt Improvements for AI Digital DSLR

## Summary of Improvements

Based on the Nano Banana prompt guide, I've significantly enhanced the prompts used in the Gemini service to produce higher quality image generation results. These improvements follow best practices for Gemini 2.5 Flash image editing.

## Key Improvements Made

### 1. Enhanced Scene Analysis Prompts

**Before**: Generic scene analysis with basic object identification
**After**: Detailed photographic analysis including:
- Key objects and elements in the scene
- Overall mood and atmosphere
- Lighting conditions and time of day
- Color palette and textures
- Potential focal points and composition opportunities

### 2. Improved Shot Type Descriptions

**Before**: Basic framing requirements
**After**: Detailed photographic specifications including:
- Specific camera angles and lens types (85mm, 50mm, 35mm)
- Detailed lighting descriptions (golden hour, soft lighting, etc.)
- Precise pose and action instructions
- Composition elements that enhance the scene's mood

### 3. Enhanced Image Editing Prompts

**Before**: Simple compositing instructions
**After**: Professional-grade editing instructions following Nano Banana best practices:

#### Image Input Order Confirmation
- Confirmed correct order: First image = SCENE, Second image = PERSON
- Clear separation of background and subject elements

#### Enhanced Composition Guidelines
- Exact matching of color temperature, lighting direction, and quality
- Proper shadow placement and intensity for realistic integration
- Scale and perspective adjustment to match scene depth
- Natural clothing blending with scene environment
- Facial detail, expression, and skin characteristic preservation
- Professional in-camera photography appearance

#### Technical Quality Requirements
- Photorealistic quality with sharp focus
- Proper depth of field matching scene lens characteristics
- Accurate color grading and white balance
- Natural skin tones and texture preservation
- Consistent lighting across all scene elements

### 4. Photorealistic Scene Descriptions

**Before**: Simple textual descriptions
**After**: Rich photographic language including:
- Camera specifications (lens types, apertures, focal lengths)
- Professional photography terminology
- Detailed lighting and shadow descriptions
- Composition and framing techniques
- Mood and atmosphere enhancement

## Best Practices Implemented

### 1. Hyper-Specific Descriptions
Instead of generic terms like "fantasy armor," we now use detailed descriptions like:
"ornate elven plate armor, etched with silver leaf patterns, with a high collar and pauldrons shaped like falcon wings"

### 2. Context and Intent
Each prompt now clearly explains the purpose:
"Create a professional e-commerce fashion photo" rather than just "Create a photo"

### 3. Professional Photography Language
Using terms like:
- "Shot with an 85mm lens at f/1.8"
- "Soft golden hour lighting from camera left"
- "Shallow depth of field creating a creamy bokeh effect"
- "Professional portrait quality"

### 4. Semantic Negative Prompts
Avoiding negative language and using positive descriptions:
Instead of "no distortion," we specify "natural perspective matching the scene"

### 5. Camera Control
Using photographic language to control composition:
- Wide-angle shot
- Macro shot
- Low-angle perspective
- Specific lens types and apertures

## Technical Implementation

### Input Order Confirmation
The prompts now explicitly confirm the correct image input order:
1. First image: Background SCENE
2. Second image: Reference PERSON (portrait)

### Quality Preservation
Enhanced instructions to preserve critical details:
- Facial features and likeness
- Skin tones and textures
- Hair strands and fabric details
- Expression and emotional content

### Style Consistency
Improved handling of outfit styles:
- Specific attention to the requested style (Casual, Formal, Artistic)
- Natural blending with scene environment
- Consistent lighting and shadow treatment

## Expected Results

These improvements should result in:
1. Higher quality photorealistic images
2. Better preservation of facial features and likeness
3. More natural integration with scene lighting and shadows
4. Professional-grade composition and framing
5. Enhanced detail in clothing and textures
6. Consistent quality across all three generated shots
7. Better alignment with the specified outfit style

The enhanced prompts follow Gemini's best practices for image generation and editing, leveraging the model's deep language understanding capabilities to produce more coherent and professional results.