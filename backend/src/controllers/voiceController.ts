import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { transcribeVoiceAudio } from '../services/voice/voiceService';

export const transcribe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { rawTranscript, languageCode = 'en' } = req.body;
    const result = await transcribeVoiceAudio({ rawTranscript, languageCode });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
