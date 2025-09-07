'use server';

/**
 * @fileOverview This file defines a Genkit flow that summarizes sales reports, providing insights into sales performance, margins, and stock turnover.
 *
 * - summarizeSalesReport - An async function that takes a sales report and the current date as input and returns a summarized sales report with key business metrics.
 * - SalesReportSummarizationInput - The input type for the summarizeSalesReport function.
 * - SalesReportSummarizationOutput - The return type for the summarizeSalesReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SalesReportSummarizationInputSchema = z.object({
  salesReport: z
    .string()
    .describe('The sales report to be summarized.'),
  currentDate: z.string().describe('The current date.'),
});
export type SalesReportSummarizationInput = z.infer<typeof SalesReportSummarizationInputSchema>;

const SalesReportSummarizationOutputSchema = z.object({
  summary: z.string().describe('A summary of the sales report with key metrics and insights.'),
});
export type SalesReportSummarizationOutput = z.infer<typeof SalesReportSummarizationOutputSchema>;

export async function summarizeSalesReport(input: SalesReportSummarizationInput): Promise<SalesReportSummarizationOutput> {
  return summarizeSalesReportFlow(input);
}

const salesReportSummarizationPrompt = ai.definePrompt({
  name: 'salesReportSummarizationPrompt',
  input: {schema: SalesReportSummarizationInputSchema},
  output: {schema: SalesReportSummarizationOutputSchema},
  prompt: `You are an AI assistant specialized in summarizing sales reports. Given the following sales report and current date, provide a concise summary highlighting key performance indicators, sales trends, margin analysis, and stock turnover rates.

Sales Report: {{{salesReport}}}
Current Date: {{{currentDate}}}`,
});

const summarizeSalesReportFlow = ai.defineFlow(
  {
    name: 'summarizeSalesReportFlow',
    inputSchema: SalesReportSummarizationInputSchema,
    outputSchema: SalesReportSummarizationOutputSchema,
  },
  async input => {
    const {output} = await salesReportSummarizationPrompt(input);
    return output!;
  }
);
