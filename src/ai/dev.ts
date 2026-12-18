import { config } from 'dotenv';
config();

import '@/ai/flows/ai-health-assistant-chat.ts';
import '@/ai/flows/genai-clinical-guidance.ts';
import '@/ai/flows/genai-health-summary-interpretation.ts';
import '@/ai/flows/medical-document-analysis.ts';
