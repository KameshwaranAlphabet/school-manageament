
'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting event titles, descriptions, and categories.
 *
 * The flow uses the class information to provide relevant suggestions for teachers creating new calendar events.
 * It exports the SmartEventSuggestionsInput and SmartEventSuggestionsOutput types, as well as the suggestEventDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartEventSuggestionsInputSchema = z.object({
  classDetails: z
    .string()
    .describe('Details about the class for which the event is being created.'),
  existingEvents: z
    .string()
    .optional()
    .describe(
      'Details about existing events for the class.  Optional.  Used to avoid duplication.'
    ),
});
export type SmartEventSuggestionsInput = z.infer<
  typeof SmartEventSuggestionsInputSchema
>;

const SmartEventSuggestionsOutputSchema = z.object({
  title: z.string().describe('Suggested title for the event.'),
  description: z.string().describe('Suggested description for the event.'),
  category: z.string().describe('Suggested category for the event.'),
});
export type SmartEventSuggestionsOutput = z.infer<
  typeof SmartEventSuggestionsOutputSchema
>;

export async function suggestEventDetails(
  input: SmartEventSuggestionsInput
): Promise<SmartEventSuggestionsOutput> {
  return smartEventSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartEventSuggestionsPrompt',
  input: {schema: SmartEventSuggestionsInputSchema},
  output: {schema: SmartEventSuggestionsOutputSchema},
  prompt: `You are an AI assistant helping teachers create calendar events.

  Given the following class details, suggest an event title, description, and category that would be relevant and informative for the teacher and students.

  Class Details: {{{classDetails}}}
  Existing Events: {{{existingEvents}}}

  Provide a concise and relevant title, a clear and informative description, and an appropriate category for the event.
  The suggestions should be creative and reflect a typical school environment.
  `,
});

const smartEventSuggestionsFlow = ai.defineFlow(
  {
    name: 'smartEventSuggestionsFlow',
    inputSchema: SmartEventSuggestionsInputSchema,
    outputSchema: SmartEventSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
