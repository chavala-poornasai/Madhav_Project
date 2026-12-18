'use server';
/**
 * @fileOverview This file defines a Genkit flow for analyzing medical documents such as prescriptions.
 * It uses vision capabilities to extract medications, dosages, and instructions from images.
 *
 * - analyzeMedicalDocument - A function that handles the document analysis process.
 * - AnalyzeMedicalDocumentInput - The input type for the function.
 * - AnalyzeMedicalDocumentOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeMedicalDocumentInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a medical document or prescription, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeMedicalDocumentInput = z.infer<typeof AnalyzeMedicalDocumentInputSchema>;

const AnalyzeMedicalDocumentOutputSchema = z.object({
  documentType: z.string().describe('The identified type of document (e.g., Prescription, Lab Report).'),
  medications: z.array(z.object({
    name: z.string().describe('Name of the medication.'),
    dosage: z.string().describe('Dosage information.'),
    frequency: z.string().describe('How often to take it.'),
    instructions: z.string().describe('Any specific instructions.'),
  })).optional().describe('Extracted medications if it is a prescription.'),
  summary: z.string().describe('A general summary of the document findings.'),
  confidence: z.number().describe('The confidence score of the analysis (0-1).'),
});
export type AnalyzeMedicalDocumentOutput = z.infer<typeof AnalyzeMedicalDocumentOutputSchema>;

export async function analyzeMedicalDocument(input: AnalyzeMedicalDocumentInput): Promise<AnalyzeMedicalDocumentOutput> {
  return analyzeMedicalDocumentFlow(input);
}

const analyzeMedicalDocumentPrompt = ai.definePrompt({
  name: 'analyzeMedicalDocumentPrompt',
  input: { schema: AnalyzeMedicalDocumentInputSchema },
  output: { schema: AnalyzeMedicalDocumentOutputSchema },
  prompt: `You are an expert clinical pharmacist and medical document analyst. Your task is to extract clear, structured information from the provided medical document image.

If the document is a prescription, identify all medications, their dosages, frequencies, and instructions. 
If it is a lab report or other medical record, provide a summary of the findings.

Always provide a confidence score based on the clarity of the image.

Photo: {{media url=photoDataUri}}`,
});

const analyzeMedicalDocumentFlow = ai.defineFlow(
  {
    name: 'analyzeMedicalDocumentFlow',
    inputSchema: AnalyzeMedicalDocumentInputSchema,
    outputSchema: AnalyzeMedicalDocumentOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeMedicalDocumentPrompt(input);
    if (!output) throw new Error('Failed to analyze document.');
    return output;
  }
);
