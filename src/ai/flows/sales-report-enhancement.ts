// Sales Report Enhancement Flow

'use server';

/**
 * @fileOverview This file defines a Genkit flow that enhances sales reports
 * by automatically including relevant seasonal factors identified by an AI.
 *
 * - enhanceSalesReport - An async function that takes a sales report as input and returns an enhanced sales report with seasonal factors.
 * - EnhanceSalesReportInput - The input type for the enhanceSalesReport function.
 * - EnhanceSalesReportOutput - The return type for the enhanceSalesReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhanceSalesReportInputSchema = z.object({
  salesReport: z
    .string()
    .describe('The original sales report to be enhanced.'),
  currentDate: z.string().describe('The current date.'),
});
export type EnhanceSalesReportInput = z.infer<typeof EnhanceSalesReportInputSchema>;

const EnhanceSalesReportOutputSchema = z.object({
  enhancedReport: z.string().describe('The sales report enhanced with seasonal factors.'),
});
export type EnhanceSalesReportOutput = z.infer<typeof EnhanceSalesReportOutputSchema>;

export async function enhanceSalesReport(input: EnhanceSalesReportInput): Promise<EnhanceSalesReportOutput> {
  return enhanceSalesReportFlow(input);
}

const salesReportEnhancementPrompt = ai.definePrompt({
  name: 'salesReportEnhancementPrompt',
  input: {
    schema: EnhanceSalesReportInputSchema,
  },
  output: {
    schema: EnhanceSalesReportOutputSchema,
  },
  prompt: `You are an AI assistant specialized in enhancing sales reports with seasonal factors.

  Given the following sales report and the current date, identify any relevant seasonal factors that might have influenced sales.
  Consider holidays, weather patterns, and other seasonal events.

  Sales Report: {{{salesReport}}}
  Current Date: {{{currentDate}}}

  Return the enhanced sales report with the identified seasonal factors incorporated into the analysis.
  The seasonal factors should be incorporated seamlessly into the existing report to maintain its original structure and readability.`,
});

const enhanceSalesReportFlow = ai.defineFlow(
  {
    name: 'enhanceSalesReportFlow',
    inputSchema: EnhanceSalesReportInputSchema,
    outputSchema: EnhanceSalesReportOutputSchema,
  },
  async input => {
    const {output} = await salesReportEnhancementPrompt(input);
    return output!;
  }
);
