"use server";

import { enhanceSalesReport } from "@/ai/flows/sales-report-enhancement";
import { summarizeSalesReport } from "@/ai/flows/sales-report-summarization";

export async function enhanceSalesReportAction(salesReport: string) {
  try {
    const result = await enhanceSalesReport({
      salesReport,
      currentDate: new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    });
    return result;
  } catch (error) {
    console.error("Error enhancing sales report:", error);
    throw new Error("Failed to enhance sales report with AI.");
  }
}

export async function summarizeSalesReportAction(salesReport: string) {
  try {
    const result = await summarizeSalesReport({
      salesReport,
      currentDate: new Date().toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    });
    return result;
  } catch (error) {
    console.error("Error summarizing sales report:", error);
    throw new Error("Failed to summarize sales report with AI.");
  }
}
