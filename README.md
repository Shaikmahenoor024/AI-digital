# AI Digital DSLR

AI Digital DSLR is a web application that allows users to create AI-generated photoshoots by combining their portrait with scene images. Using Google's Gemini AI, the application generates realistic images of the user placed in various scenes with different outfit styles.

## Features

- **Portrait Upload**: Upload a clear photo of yourself
- **Outfit Styles**: Choose from Casual, Formal, or Artistic styles
- **Scene Selection**: Capture a scene with your camera or upload an image
- **AI Generation**: Creates three different photos using Google's Gemini AI:
  - Closeup Shot
  - Medium Close-up Shot
  - Knees-Up Medium Wide Shot
- **Portfolio**: Save your favorite images to a personal gallery
- **Compare Mode**: Generate and compare images with all outfit styles
- **Social Sharing**: Share your creations on social media platforms
- **Download**: Save generated images to your device

## How It Works

1. Upload a portrait photo of yourself
2. Select an outfit style (Casual, Formal, Artistic) or enable Compare Mode
3. Choose to capture a scene with your camera or upload a scene image
4. The AI analyzes the scene and generates photos of you in that scene
5. View, download, and save your favorite images to your portfolio
6. Optionally compare all outfit styles side-by-side

## Tech Stack

- **Frontend**: React with TypeScript
- **Styling**: Custom CSS with Tailwind CDN
- **AI Service**: Google Gemini API
- **Build Tool**: Vite

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the root directory with your Google Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/
│   ├── CameraView.tsx
│   ├── ChooseOutfitStyle.tsx
│   ├── ChooseSceneSource.tsx
│   ├── CompareView.tsx
│   ├── Header.tsx
│   ├── ImageUploader.tsx
│   ├── Loader.tsx
│   └── ResultView.tsx
├── services/
│   └── geminiService.ts
├── App.tsx
├── index.tsx
├── types.ts
└── index.css
```

## Components

- **App.tsx**: Main application component managing the flow and state
- **Header.tsx**: Application header with branding
- **ImageUploader.tsx**: Drag-and-drop image upload component
- **CameraView.tsx**: Camera interface for capturing scene images
- **ChooseSceneSource.tsx**: UI for selecting between camera and upload
- **ChooseOutfitStyle.tsx**: UI for selecting outfit style
- **CompareView.tsx**: UI for comparing different outfit styles
- **Loader.tsx**: Loading screen with progress messages
- **ResultView.tsx**: Results display with portfolio and sharing functionality

## Services

- **geminiService.ts**: Interface with Google's Gemini AI API for image generation

## Styling

The application uses a dark theme with purple/pink gradients. Custom CSS is used for most styling, with Tailwind CDN providing utility classes for rapid development.

## Browser Support

- Modern browsers with ES6+ support
- Camera API support for camera capture feature
- localStorage support for portfolio feature

## Future Enhancements

- Additional outfit styles
- Scene enhancement options (lighting, weather)
- Batch processing for multiple scenes
- User accounts and cloud storage

## License

This project is licensed under the MIT License.