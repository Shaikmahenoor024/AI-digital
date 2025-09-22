# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI Digital DSLR is a React-based web application that allows users to create AI-generated photoshoots by combining their portrait with scene images. The application supports two AI providers: Google Gemini API and Kie.ai Seedream API, both using sophisticated scene analysis for professional-quality results.

## Development Commands

### Essential Commands
- `npm install` - Install all dependencies
- `npm run dev` - Start development server on http://localhost:4000
- `npm run dev:https` - Start development server with HTTPS
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Environment Setup
Create a `.env.local` file with the following API keys:
```env
GEMINI_API_KEY=your_google_gemini_api_key_here
SEEDREAM_API_KEY=your_kie_ai_seedream_api_key_here
```

**Important**: Both API keys are required even when using only one provider, as Seedream uses Gemini for scene analysis.

## Architecture Overview

### Application Flow
1. **Step 1**: Upload User Portrait
2. **Step 2**: Choose AI Provider (Gemini vs Seedream) - defaults to Seedream
3. **Step 3**: Choose Outfit Style (Casual, Formal, Artistic)
4. **Step 4**: Choose Scene Source (Camera or Upload)
5. **Step 5**: Capture/Upload Scene Image
6. **Step 6**: AI Generation (Processing)
7. **Step 7**: View Results with Download, Portfolio, and Sharing Options

### Key Components Structure
- **App.tsx**: Main application component managing state and step-based navigation with progress tracking
- **components/**: All UI components organized by functionality
  - `ChooseApiProvider.tsx`: API provider selection interface with descriptions
  - `ChooseOutfitStyle.tsx`: Outfit style selection with visual icons
  - `CameraView.tsx`: Camera interface for scene capture using MediaDevices API
  - `ImageUploader.tsx`: Drag-and-drop image upload with validation
  - `ResultView.tsx`: Results display with portfolio and social sharing
  - `CompareView.tsx`: Side-by-side outfit style comparison with regeneration
- **services/**: API integration layer with sophisticated prompt generation
  - `geminiService.ts`: Google Gemini API integration with scene analysis
  - `seedreamService.ts`: Kie.ai Seedream API with hybrid Gemini+Seedream approach

### AI Provider Integration

#### Gemini API Implementation (Pure Gemini)
- **Step 1**: Scene Analysis - Gemini 2.5 Flash analyzes scene for creative direction
- **Step 2**: Image Generation - Gemini 2.5 Flash Image Preview generates final images
- **Prompts**: Professional photography prompts with camera specifications (85mm, 50mm, 35mm)
- **Output**: 3 different shot types with scene-aware composition

#### Seedream API Implementation (Hybrid Approach)
- **Step 1**: Scene Analysis - Uses Gemini 2.5 Flash for sophisticated scene understanding
- **Step 2**: Image Upload - Uploads images to Kie.ai file service
- **Step 3**: Task Creation - Creates 3 concurrent Seedream tasks with detailed prompts
- **Step 4**: Task Polling - Monitors task completion via `/api/v1/jobs/recordInfo` endpoint
- **Step 5**: Image Retrieval - Fetches generated images and converts to base64
- **Output**: 3 professional shots using Seedream's high-quality image editing

### Professional Photography Approach

Both APIs use the same sophisticated prompt generation:

1. **85mm Close-up Portrait**: Face and shoulders, professional lighting, shallow depth of field
2. **50mm Medium Shot**: Chest/waist up, natural scene interaction, balanced composition
3. **35mm Environmental Shot**: Knees-up framing, scene context, clear facial features

### State Management
The application uses React hooks for comprehensive state management:
- `userImage`: Base64 string of uploaded portrait
- `sceneImage`: Base64 string of uploaded/captured scene
- `apiProvider`: Selected AI service ('gemini' | 'seedream')
- `outfitStyle`: Selected style ('Casual' | 'Formal' | 'Artistic')
- `compareMode`: Boolean for multi-style comparison mode
- `generatedImages`: Array of generated image results
- `step`: Current application step using enum-based navigation

### API Integration Details

#### Seedream API Workflow
1. **File Upload**: POST to `https://kieai.redpandaai.co/api/file-base64-upload`
2. **Task Creation**: POST to `https://api.kie.ai/api/v1/jobs/createTask`
3. **Status Polling**: GET `https://api.kie.ai/api/v1/jobs/recordInfo?taskId={id}`
4. **Result Processing**: Parse `resultJson` field for image URLs

#### Error Handling Patterns
- **No Fallback**: Each API provider works independently
- **Clear Error Messages**: Specific error reporting for debugging
- **Missing API Keys**: Explicit validation with setup instructions
- **Task Failures**: Graceful handling of partial results

### Image Processing Workflow
1. **Client-side Upload**: File validation and base64 conversion
2. **Scene Analysis**: AI analyzes lighting, mood, composition opportunities
3. **Prompt Generation**: Creates detailed photography prompts with technical specifications
4. **Concurrent Generation**: Multiple tasks for varied shot types
5. **Result Assembly**: Converts API responses to displayable base64 images

### Portfolio System
- **Storage**: localStorage for client-side persistence
- **Data Structure**: Each portfolio item contains:
  - Unique ID and timestamp
  - Base64 image data
  - Lens type information (closeup, medium, environmental)
  - Outfit style metadata
- **Management**: Add, view, delete functionality with fullscreen preview

## Development Notes

### API Configuration
- **Vite Setup**: Environment variables exposed via `define` configuration
- **Dual API Keys**: Both Gemini and Seedream keys required for full functionality
- **Error Validation**: Runtime checks for missing configuration

### Styling Implementation
- **Framework**: Custom CSS with Tailwind CDN utilities
- **Theme**: Consistent dark theme with purple/pink gradients
- **Responsive**: Mobile-first design with phone-like frame aesthetics
- **Animations**: Smooth fade-in transitions between steps

### Performance Optimizations
- **Concurrent Processing**: Multiple API calls run in parallel
- **Client-side Processing**: Reduces server dependencies
- **Progressive Enhancement**: Graceful degradation for failed requests
- **Efficient Polling**: Smart retry logic with exponential backoff

### Advanced Features
- **Compare Mode**: Generates images with all outfit styles simultaneously
- **Social Sharing**: Direct sharing to social media platforms
- **Portfolio Management**: Local storage with export capabilities
- **Camera Integration**: Direct scene capture using browser APIs

## Troubleshooting

### Common Issues
1. **API Key Errors**: Verify both keys in `.env.local` and Vite configuration
2. **Task Polling Failures**: Check Seedream API endpoint availability
3. **Image Upload Issues**: Validate file size (<10MB) and format (JPEG, PNG, WebP)
4. **Generation Timeouts**: Increase polling timeout for complex scenes

### Development Tips
- **Console Monitoring**: All API calls logged with detailed request/response data
- **Error Boundaries**: Component-level error handling for robust UX
- **API Testing**: Use browser network tab to inspect API interactions
- **Prompt Debugging**: Generated prompts logged for optimization

### API Provider Selection
- **Seedream (Default)**: Faster, higher quality, concurrent task processing
- **Gemini**: Integrated analysis+generation, quota-based pricing
- **Hybrid Approach**: Seedream uses Gemini for scene analysis, combining strengths

### Best Practices
- **Image Quality**: Use high-resolution portraits and clear scenes
- **Prompt Optimization**: Scene analysis creates contextually relevant prompts
- **Error Recovery**: Partial results still displayed if some tasks succeed
- **User Feedback**: Real-time progress indicators and status updates