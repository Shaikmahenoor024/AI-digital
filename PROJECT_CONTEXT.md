# AI Digital DSLR - Project Context

## Overview
AI Digital DSLR is a React-based web application that allows users to create AI-generated photoshoots by combining their portrait with scene images. The application uses Google's Gemini AI to generate realistic images of the user placed in various scenes with different outfit styles.

## Core Features
1. **Portrait Upload**: Users can upload a clear photo of themselves
2. **Outfit Style Selection**: Choose from three outfit styles (Casual, Formal, Artistic)
3. **Scene Selection**: Either capture a scene with the camera or upload a scene image
4. **AI Image Generation**: Uses Google's Gemini AI to generate three different photos of the user in the scene:
   - Closeup Shot (face and shoulders)
   - Medium Close-up Shot (chest/waist up, interacting with scene elements)
   - Knees-Up Medium Wide Shot (framed from above knees up)
5. **Result Viewing**: View, download, and save generated images to a portfolio
6. **Portfolio Management**: Save favorite images to a local storage portfolio
7. **Compare Mode**: Generate and compare images with all outfit styles side-by-side
8. **Social Sharing**: Share creations on social media platforms

## Application Flow
1. **Step 1**: Upload User Portrait
2. **Step 2**: Choose Outfit Style (Casual, Formal, Artistic) or enable Compare Mode
3. **Step 3**: Choose Scene Source (Camera or Upload)
4. **Step 4**: Capture/Upload Scene Image
5. **Step 5**: AI Generation (Processing)
6. **Step 6**: View Results with Download, Portfolio, and Sharing Options
7. **Step 7** (Optional): Compare Mode for viewing all outfit styles

## Technical Architecture

### Frontend
- **Framework**: React with TypeScript
- **Styling**: Custom CSS with Tailwind CDN for utility classes
- **State Management**: React useState and useEffect hooks
- **Routing**: Single-page application with step-based navigation
- **Camera API**: Browser's MediaDevices API for camera access
- **Storage**: localStorage for portfolio persistence

### Backend/Services
- **AI Service**: Google's Gemini AI API
- **Image Processing**: Client-side image handling with Canvas API
- **Environment Variables**: API key management through .env files

### Components
1. **App.tsx**: Main application component managing state and flow
2. **Header.tsx**: Application header with title and branding
3. **ImageUploader.tsx**: Component for uploading images with drag-and-drop
4. **CameraView.tsx**: Camera interface for capturing scene images
5. **ChooseSceneSource.tsx**: UI for selecting between camera and upload
6. **ChooseOutfitStyle.tsx**: UI for selecting outfit style
7. **CompareView.tsx**: UI for comparing different outfit styles
8. **Loader.tsx**: Loading screen with progress messages
9. **ResultView.tsx**: Results display with portfolio and sharing functionality

### Services
1. **geminiService.ts**: Interface with Google's Gemini AI API
   - `generatePromptsForScene`: Analyzes scene and generates creative prompts
   - `generateEditedImage`: Generates final images based on prompts

## UI/UX Features
- **Responsive Design**: Mobile-first approach with phone-like frame
- **Progress Indicator**: Visual progress bar showing current step
- **Back Navigation**: Ability to go back to previous steps
- **Preview Thumbnails**: Display of uploaded images in subsequent steps
- **Drag-and-Drop**: Intuitive file upload interface
- **Loading States**: Detailed progress information during AI generation
- **Portfolio**: Saved images gallery with management options
- **Compare Mode**: Side-by-side comparison of all outfit styles
- **Social Sharing**: Share creations on social media platforms
- **Fullscreen View**: Ability to view images in fullscreen mode

## Styling Approach
- **Color Scheme**: Dark theme with purple/pink gradients
- **Typography**: Inter font family for modern look
- **Animations**: Fade-in transitions between steps
- **Gradients**: Primary purple-to-pink gradients for buttons and highlights
- **Shadows**: Depth effects with layered shadows

## Data Flow
1. User uploads portrait → Stored in state
2. User selects outfit style or enables compare mode → Stored in state
3. User provides scene (camera/upload) → Stored in state
4. App calls Gemini API with scene and portrait
5. Gemini generates creative prompts based on scene analysis
6. App generates images using prompts and user portrait
7. Results displayed in gallery format
8. User can download, save to portfolio, or share creations

## Error Handling
- Image upload validation
- Camera access permissions
- API error handling with user-friendly messages
- Fallback mechanisms for AI generation failures

## Local Storage Usage
- Portfolio items saved with:
  - Unique ID
  - Base64 image data
  - Lens type information
  - Timestamp

## Future Enhancement Opportunities
1. Additional outfit styles
2. Scene enhancement options (lighting, weather)
3. Batch processing for multiple scenes
4. User accounts and cloud storage

## Development Setup
1. Install dependencies: `npm install`
2. Set up environment variables in `.env.local`:
   - `GEMINI_API_KEY` = Your Google Gemini API key
3. Run development server: `npm run dev`
4. Build for production: `npm run build`

## Dependencies
- React 19.1.1
- React DOM 19.1.1
- Google GenAI 1.17.0
- TypeScript ~5.8.2
- Vite 6.2.0

## Browser Support
- Modern browsers with ES6+ support
- Camera API support for camera capture feature
- localStorage support for portfolio feature