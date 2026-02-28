'use server';
/**
 * @fileOverview An AI agent for generating product details such as categories and descriptions.
 *
 * - adminGenerateProductDetails - A function that handles the generation of product details.
 * - AdminGenerateProductDetailsInput - The input type for the adminGenerateProductDetails function.
 * - AdminGenerateProductDetailsOutput - The return type for the adminGenerateProductDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdminGenerateProductDetailsInputSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  basicDetails: z
    .string()
    .optional()
    .describe('Any additional basic details or keywords about the product.'),
});
export type AdminGenerateProductDetailsInput = z.infer<
  typeof AdminGenerateProductDetailsInputSchema
>;

const AdminGenerateProductDetailsOutputSchema = z.object({
  suggestedCategories: z
    .array(z.string())
    .describe('A list of up to 3 suggested categories for the product.'),
  productDescription: z
    .string()
    .describe(
      'A concise and compelling product description suitable for an e-commerce website.'
    ),
});
export type AdminGenerateProductDetailsOutput = z.infer<
  typeof AdminGenerateProductDetailsOutputSchema
>;

export async function adminGenerateProductDetails(
  input: AdminGenerateProductDetailsInput
): Promise<AdminGenerateProductDetailsOutput> {
  return adminGenerateProductDetailsFlow(input);
}

const productDetailsPrompt = ai.definePrompt({
  name: 'adminGenerateProductDetailsPrompt',
  input: {schema: AdminGenerateProductDetailsInputSchema},
  output: {schema: AdminGenerateProductDetailsOutputSchema},
  prompt: `You are an expert product detail enhancer. Your task is to suggest relevant categories and generate a concise, compelling product description for a retail product.

Based on the following information:
Product Name: {{{productName}}}
Basic Details: {{{basicDetails}}}

Please provide:
1. A list of up to 3 suggested categories that best fit the product.
2. A concise and compelling product description, suitable for an e-commerce website.

Return the response in JSON format, strictly adhering to the following schema:
{{jsonSchema outputSchema}}`,
});

const adminGenerateProductDetailsFlow = ai.defineFlow(
  {
    name: 'adminGenerateProductDetailsFlow',
    inputSchema: AdminGenerateProductDetailsInputSchema,
    outputSchema: AdminGenerateProductDetailsOutputSchema,
  },
  async (input) => {
    const {output} = await productDetailsPrompt(input);
    return output!;
  }
);
