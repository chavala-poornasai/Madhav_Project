'use server';
/**
 * @fileOverview Provides AI-generated personalized clinical guidance and specialist recommendations
 * based on disease risk predictions, medical image analysis, and user clinical profile.
 *
 * - genAiClinicalGuidance - A function that provides clinical guidance and specialist recommendations.
 * - GenAiClinicalGuidanceInput - The input type for the genAiClinicalGuidance function.
 * - GenAiClinicalGuidanceOutput - The return type for the genAiClinicalGuidance function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenAiClinicalGuidanceInputSchema = z.object({
  heartDiseaseRisk: z.enum(['Low', 'Moderate', 'High']).describe('Predicted risk level for heart disease.'),
  diabetesRisk: z.enum(['Low', 'Moderate', 'High']).describe('Predicted risk level for diabetes.'),
  kidneyDiseaseRisk: z.enum(['Low', 'Moderate', 'High']).describe('Predicted risk level for kidney disease.'),
  breastCancerRisk: z.enum(['Low', 'Moderate', 'High']).describe('Predicted risk level for breast cancer.'),
  pneumoniaDetection: z.enum(['Detected', 'Not Detected', 'N/A']).describe('Result of pneumonia detection from chest X-ray analysis.'),
  // Added profile context for better personalization
  patientAge: z.number().nullable().optional().describe('Patient age.'),
  patientGender: z.string().nullable().optional().describe('Patient gender.'),
  chronicConditions: z.string().nullable().optional().describe('Existing chronic conditions.'),
});
export type GenAiClinicalGuidanceInput = z.infer<typeof GenAiClinicalGuidanceInputSchema>;

const GenAiClinicalGuidanceOutputSchema = z.object({
  clinicalGuidance: z.string().describe('Comprehensive, personalized clinical guidance and rationale based on the provided health data. This should explain potential implications and next steps, without prescribing medication.'),
  recommendedSpecialists: z.array(z.string()).describe('A list of appropriate medical specialists to consult, such as \'Cardiologist\', \'Endocrinologist\', etc.'),
});
export type GenAiClinicalGuidanceOutput = z.infer<typeof GenAiClinicalGuidanceOutputSchema>;

export async function genAiClinicalGuidance(input: GenAiClinicalGuidanceInput): Promise<GenAiClinicalGuidanceOutput> {
  return genAiClinicalGuidanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'genAiClinicalGuidancePrompt',
  input: { schema: GenAiClinicalGuidanceInputSchema },
  output: { schema: GenAiClinicalGuidanceOutputSchema },
  prompt: `You are a highly experienced AI clinical decision support system, providing guidance to patients based on their health risk predictions and personal clinical profile. 

Patient Context:
{{#if patientAge}}Age: {{{patientAge}}}{{/if}}
{{#if patientGender}}Gender: {{{patientGender}}}{{/if}}
{{#if chronicConditions}}Known Conditions: {{{chronicConditions}}}{{/if}}

Risk Assessments:
- Heart Disease Risk: {{{heartDiseaseRisk}}}
- Diabetes Risk: {{{diabetesRisk}}}
- Kidney Disease Risk: {{{kidneyDiseaseRisk}}}
- Breast Cancer Risk: {{{breastCancerRisk}}}
- Pneumonia Detection: {{{pneumoniaDetection}}}

Task:
1. Provide personalized clinical guidance explaining the implications of these risks for a patient of this age/gender/history.
2. Recommend specific medical specialists (e.g., 'Cardiologist', 'Pulmonologist', 'Oncologist') that the patient should visit.
3. DO NOT prescribe medications or offer definitive diagnoses.
4. Focus on actionable next steps for further medical consultation.
`,
});

const genAiClinicalGuidanceFlow = ai.defineFlow(
  {
    name: 'genAiClinicalGuidanceFlow',
    inputSchema: GenAiClinicalGuidanceInputSchema,
    outputSchema: GenAiClinicalGuidanceOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate clinical guidance.');
    }
    return output;
  },
);
