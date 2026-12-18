'use server';
/**
 * @fileOverview An AI health assistant that provides general guidance, explains potential conditions,
 * and suggests appropriate specialists based on user symptoms or medical questions.
 * It explicitly avoids prescribing medications.
 *
 * - aiHealthAssistantChat - A function that handles the AI health assistant chat process.
 * - AiHealthAssistantChatInput - The input type for the aiHealthAssistantChat function.
 * - AiHealthAssistantChatOutput - The return type for the aiHealthAssistantChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiHealthAssistantChatInputSchema = z.object({
  message: z.string().describe('The user\u0027s symptoms or medical questions.'),
});
export type AiHealthAssistantChatInput = z.infer<typeof AiHealthAssistantChatInputSchema>;

const AiHealthAssistantChatOutputSchema = z.object({
  guidance: z.string().describe('General health guidance based on the user\u0027s input.'),
  potentialConditions: z.array(z.string()).describe('A list of potential conditions based on the input.'),
  specialistSuggestions: z.array(z.string()).describe('A list of suggested medical specialists to consult.'),
  disclaimer: z
    .string()
    .describe(
      'A mandatory disclaimer stating that the information provided is not medical advice and a doctor should be consulted.'
    ),
});
export type AiHealthAssistantChatOutput = z.infer<typeof AiHealthAssistantChatOutputSchema>;

export async function aiHealthAssistantChat(input: AiHealthAssistantChatInput): Promise<AiHealthAssistantChatOutput> {
  return aiHealthAssistantChatFlow(input);
}

const aiHealthAssistantChatPrompt = ai.definePrompt({
  name: 'aiHealthAssistantChatPrompt',
  input: { schema: AiHealthAssistantChatInputSchema },
  output: { schema: AiHealthAssistantChatOutputSchema },
  prompt: `You are an AI Health Assistant designed to provide helpful, general guidance and information to users based on their symptoms or medical questions. You are NOT a medical doctor and must NEVER provide medical diagnoses, prescribe medications, or offer definitive treatment plans. Your primary goal is to educate the user, explain potential conditions in a general sense, and suggest appropriate types of medical specialists they should consult.

Always include a disclaimer at the end that clearly states that the information provided is not medical advice and that they should consult a qualified healthcare professional for any health concerns.

User's message: {{{message}}}

Please respond with general guidance, potential conditions, and specialist suggestions, formatted as a JSON object.`,
});

const aiHealthAssistantChatFlow = ai.defineFlow(
  {
    name: 'aiHealthAssistantChatFlow',
    inputSchema: AiHealthAssistantChatInputSchema,
    outputSchema: AiHealthAssistantChatOutputSchema,
  },
  async (input) => {
    const { output } = await aiHealthAssistantChatPrompt(input);
    return output!;
  }
);
