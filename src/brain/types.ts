import type { ParticleType, RoomId, TomMood } from '../store/useGameStore';
import type { BilingualUtterance } from '../voice/ttsEngine';

export interface BrainContext {
  room: RoomId;
  childName?: string;
}

export interface BrainResponse {
  utterance: BilingualUtterance;
  mood: TomMood;
  particles?: ParticleType;
  wordTag?: string;
  starReward?: number;
}

export interface BrainProvider {
  respond(transcript: string, context: BrainContext): Promise<BrainResponse> | BrainResponse;
}
