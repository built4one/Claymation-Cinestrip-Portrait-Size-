export type FrameType = 'SETUP' | 'ACTION' | 'CLIMAX' | 'RESOLUTION';

export type FrameStatus = 'PENDING' | 'GENERATING' | 'COMPLETE' | 'FAILED';

export interface SceneFrame {
  id: number;
  type: FrameType;
  basePrompt: string; // The specific action for this frame
  fullPrompt: string; // Master description + base prompt
  imageUrl: string | null;
  status: FrameStatus;
}

export interface DirectorOutput {
  masterCharacterDescription: string;
  frames: {
    type: FrameType;
    description: string;
    cameraAngle: string;
  }[];
}

export interface AppState {
  userPrompt: string;
  isDirecting: boolean;
  frames: SceneFrame[];
  error: string | null;
}
