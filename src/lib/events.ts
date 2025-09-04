

'use server';

import { faker } from '@faker-js/faker';
import type { SchoolEvent, EventCategory, EventAudience } from '@/types';

// Firestore connection details
const projectId = 'myalphabet-app';
const collection = 'Calender';
const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}`;
const FIREBASE_API_KEY = "AIzaSyBlKA38S0QKvNpTMeW25hG8gV9fqw7wahY";

// Helper function to map Firestore document to SchoolEvent type
const mapDocumentToEvent = (doc: any): SchoolEvent => {
    const fields = doc.fields;
    return {
        id: doc.name.split('/').pop(),
        title: fields.title.stringValue,
        description: fields.description?.stringValue || '',
        start: new Date(fields.start.timestampValue),
        end: new Date(fields.end.timestampValue),
        allDay: fields.allDay.booleanValue,
        categoryId: fields.categoryId.stringValue,
        createdBy: fields.createdBy?.stringValue || '',
        audience: (fields.audience?.stringValue || 'school') as EventAudience,
    };
};


// We will call this inside getEvents to ensure data is generated.
export const getEvents = async (): Promise<SchoolEvent[]> => {
  try {
    const response = await fetch(`${FIRESTORE_URL}?key=${FIREBASE_API_KEY}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        cache: 'no-store', // Ensure fresh data
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch events: ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.documents) {
        return [];
    }
    
    const events = data.documents.map(mapDocumentToEvent);
    return events;
  } catch (error) {
    console.error('Error fetching events from Firestore:', error);
    return []; // Return an empty array on error
  }
};

export const addEvent = async (event: Omit<SchoolEvent, 'id'>): Promise<SchoolEvent> => {
    const firestoreData = {
        fields: {
            title: { stringValue: event.title },
            description: { stringValue: event.description || '' },
            start: { timestampValue: event.start.toISOString() },
            end: { timestampValue: event.end.toISOString() },
            allDay: { booleanValue: !!event.allDay },
            categoryId: { stringValue: event.categoryId },
            createdBy: { stringValue: event.createdBy },
            audience: { stringValue: event.audience },
        },
    };

    const response = await fetch(`${FIRESTORE_URL}?key=${FIREBASE_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(firestoreData),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to add event: ${errorData.error.message}`);
    }
    
    const newDoc = await response.json();
    return mapDocumentToEvent(newDoc);
};

export const updateEvent = async (updatedEvent: SchoolEvent): Promise<SchoolEvent> => {
   const documentId = updatedEvent.id;
   const updateUrl = `${FIRESTORE_URL}/${documentId}?key=${FIREBASE_API_KEY}`;
   
    const firestoreData = {
        fields: {
            title: { stringValue: updatedEvent.title },
            description: { stringValue: updatedEvent.description || '' },
            start: { timestampValue: updatedEvent.start.toISOString() },
            end: { timestampValue: updatedEvent.end.toISOString() },
            allDay: { booleanValue: !!updatedEvent.allDay },
            categoryId: { stringValue: updatedEvent.categoryId },
            createdBy: { stringValue: updatedEvent.createdBy },
            audience: { stringValue: updatedEvent.audience },
        },
    };

    const response = await fetch(updateUrl, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(firestoreData),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to update event: ${errorData.error.message}`);
    }
    
    const newDoc = await response.json();
    return mapDocumentToEvent(newDoc);
};

export const deleteEvent = async (eventId: string): Promise<{ success: boolean }> => {
  const deleteUrl = `${FIRESTORE_URL}/${eventId}?key=${FIREBASE_API_KEY}`;

  const response = await fetch(deleteUrl, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json();
    console.error('Failed to delete event:', errorData);
    throw new Error(`Failed to delete event: ${errorData.error.message}`);
  }

  return { success: true };
};
