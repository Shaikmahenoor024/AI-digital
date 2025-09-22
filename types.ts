export enum AppStep {
  UPLOAD_USER_IMAGE,
  CHOOSE_API_PROVIDER,
  CHOOSE_OUTFIT_STYLE,
  UPLOAD_CUSTOM_OUTFIT,
  TAKE_PHOTO_OUTFIT,
  CHOOSE_SCENE_SOURCE,
  TAKE_PHOTO_SCENE,
  UPLOAD_SCENE,
  CHOOSE_SHOT_TYPE,
  GENERATING,
  SHOW_RESULT,
  COMPARE_MODE,
  ERROR,
}

export enum ShotType {
  CLOSEUP = "85mm",
  MEDIUM = "50mm",
  ENVIRONMENTAL = "35mm"
}

export enum OutfitStyle {
  CASUAL = "Casual",
  FORMAL = "Formal",
  ARTISTIC = "Artistic",
  CUSTOM = "Custom"
}

export enum GenerationModel {
  GEMINI = "gemini",
  SEEDREAM = "seedream"
}
