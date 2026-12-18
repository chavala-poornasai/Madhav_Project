'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a personalized health summary.
 * It takes patient health data including disease predictions, image analysis results,
 * and AI assistant interactions, and synthesizes them into a clear, personalized,
 * and easy-to-understand summary of overall health risk, insights, and recommended next steps.
 *
 * - interpretHealthSummary - A function that handles the health summary interpretation process.
 * - GenAIHealthSummaryInterpretationInput - The input type for the interpretHealthSummary function.
 * - GenAIHealthSummaryInterpretationOutput - The return type for the interpretHealthSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenAIHealthSummaryInterpretationInputSchema = z.object({
  patientName: z.string().nullable().optional().describe('The name of the patient for personalization.'),
  patientAge: z.number().nullable().optional().describe('The age of the patient for context.'),
  patientGender: z.string().nullable().optional().describe('The gender of the patient for context.'),
  diseasePredictions: z.array(
    z.object({
      condition: z.string().describe('The name of the predicted disease (e.g., Heart Disease, Diabetes).'),
      riskLevel: z.enum(['Low', 'Moderate', 'High']).describe('The assessed risk level for the condition.'),
      recommendation: z.string().describe('Specialist recommendation for this condition (e.g., consult a cardiologist).'),
      details: z.string().optional().describe('Any additional details or reasoning for the prediction.'),
    })
  ).describe('An array of disease risk predictions and recommendations.'),
  imageAnalysisResults: z.array(
    z.object({
      imageType: z.string().describe('The type of medical image (e.g., Chest X-ray).'),
      finding: z.string().describe('The finding from the image analysis (e.g., "No Pneumonia detected", "Pneumonia detected").'),
      recommendation: z.string().describe('Specialist recommendation related to the image finding (e.g., consult a pulmonologist).'),
      details: z.string().optional().describe('Any additional details about the image analysis.'),
    })
  ).describe('An array of medical image analysis results and recommendations.'),
  assistantInteractions: z.array(
    z.string().describe('Key guidance or insights provided by the AI Health Assistant.')
  ).describe('A summary of key interactions and guidance from the AI Health Assistant.'),
});
export type GenAIHealthSummaryInterpretationInput = z.infer<typeof GenAIHealthSummaryInterpretationInputSchema>;

const GenAIHealthSummaryInterpretationOutputSchema = z.object({
  overallSummary: z.string().describe('A clear, personalized, and easy-to-understand summary of the patient\'s overall health status, including key insights.'),
  keyRisks: z.array(z.string()).describe('A concise, bulleted list of key identified health risks.'),
  nextSteps: z.array(z.string()).describe('A concise, bulleted list of recommended next steps, such as consulting specialists or lifestyle adjustments. Do NOT recommend any medications.'),
});
export type GenAIHealthSummaryInterpretationOutput = z.infer<typeof GenAIHealthSummaryInterpretationOutputSchema>;

// Wrapper function
export async function interpretHealthSummary(input: GenAIHealthSummaryInterpretationInput): Promise<GenAIHealthSummaryInterpretationOutput> {
  return genAIHealthSummaryInterpretationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'genAIHealthSummaryInterpretationPrompt',
  input: { schema: GenAIHealthSummaryInterpretationInputSchema },
  output: { schema: GenAIHealthSummaryInterpretationOutputSchema },
  prompt: `You are a highly skilled AI medical assistant specialized in summarizing complex health data into clear, personalized, and actionable reports for patients. Your goal is to help patients understand their overall health status, identify key risks, and provide actionable next steps for further medical consultation. Do NOT recommend any specific medications.

Patient Information:
{{#if patientName}}Name: {{{patientName}}}
{{/if}}{{#if patientAge}}Age: {{{patientAge}}}
{{/if}}{{#if patientGender}}Gender: {{{patientGender}}}
{{/if}}

Disease Risk Predictions:
{{#if diseasePredictions}}
  {{#each diseasePredictions}}
- Condition: {{{this.condition}}} (Risk Level: {{{this.riskLevel}}})
  Recommendation: {{{this.recommendation}}}
  {{#if this.details}}Details: {{{this.details}}}
  {{/if}}
  {{/each}}
{{else}}
No specific disease risk predictions available.
{{/if}}

Medical Image Analysis Results:
{{#if imageAnalysisResults}}
  {{#each imageAnalysisResults}}
- Image Type: {{{this.imageType}}}
  Finding: {{{this.finding}}}
  Recommendation: {{{this.recommendation}}}
  {{#if this.details}}Details: {{{this.details}}}
  {{/if}}
  {{/each}}
{{else}}
No medical image analysis results available.
{{/if}}

AI Health Assistant Interactions/Guidance:
{{#if assistantInteractions}}
  {{#each assistantInteractions}}
- {{{this}}}
  {{/each}}
{{else}}
No previous AI Health Assistant interactions or guidance available.
{{/if}}

Based on the provided information, generate a comprehensive, personalized, and easy-to-understand health summary.
Your summary should include:
1.  An 'overallSummary' providing a concise narrative of the patient's current health status and key insights.
2.  A 'keyRisks' array, listing significant health risks identified in bullet points.
3.  A 'nextSteps' array, outlining clear, actionable recommendations for follow-up, such as consulting specific specialists or general health advice. Ensure you do NOT recommend any medications.

Focus on clarity, empathy, and empowering the patient to seek appropriate medical consultation.
`,
});

const genAIHealthSummaryInterpretationFlow = ai.defineFlow(
  {
    name: 'genAIHealthSummaryInterpretationFlow',
    inputSchema: GenAIHealthSummaryInterpretationInputSchema,
    outputSchema: GenAIHealthSummaryInterpretationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
