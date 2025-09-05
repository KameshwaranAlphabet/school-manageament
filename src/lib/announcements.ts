
'use server';

import type { Announcement, AnnouncementTargetType, Department, AnnouncementCategory } from '@/types';
import { faker } from '@faker-js/faker'; // Keep faker just for authorAvatar for now

// Firestore connection details
const projectId = 'myalphabet-app';
const collection = 'Announcement';
const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}`;
const FIREBASE_API_KEY = "AIzaSyBlKA38S0QKvNpTMeW25hG8gV9fqw7wahY";


// Helper function to map Firestore document to Announcement type
const mapDocumentToAnnouncement = (doc: any): Announcement => {
    const fields = doc.fields;
    return {
        id: doc.name.split('/').pop(),
        title: fields.title?.stringValue || 'Untitled Announcement',
        content: fields.content?.stringValue || '',
        author: fields.author?.stringValue || 'Unknown Author',
        authorAvatar: fields.authorAvatar?.stringValue || '',
        createdAt: fields.createdAt?.timestampValue ? new Date(fields.createdAt.timestampValue) : new Date(),
        targetType: (fields.targetType?.stringValue as AnnouncementTargetType) || 'school',
        targetValues: fields.targetValues?.arrayValue?.values?.map((v: any) => v.stringValue) || [],
        category: (fields.category?.stringValue as AnnouncementCategory) || 'General',
    };
};

export const getAnnouncements = async (): Promise<Announcement[]> => {
  try {
    const response = await fetch(`${FIRESTORE_URL}?key=${FIREBASE_API_KEY}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        cache: 'no-store', // Ensure fresh data
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch announcements: ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.documents) {
        return [];
    }
    
    const announcements = data.documents.map(mapDocumentToAnnouncement);
    // Sort by most recent
    return announcements.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.error('Error fetching announcements from Firestore:', error);
    return []; // Return an empty array on error
  }
};

export const addAnnouncement = async (announcement: Omit<Announcement, 'id' | 'createdAt'>): Promise<Announcement> => {
    const firestoreData = {
        fields: {
            title: { stringValue: announcement.title },
            content: { stringValue: announcement.content },
            author: { stringValue: announcement.author },
            authorAvatar: { stringValue: announcement.authorAvatar || '' },
            createdAt: { timestampValue: new Date().toISOString() },
            targetType: { stringValue: announcement.targetType },
            category: { stringValue: announcement.category },
            ...(announcement.targetValues && { 
                targetValues: { 
                    arrayValue: { 
                        values: announcement.targetValues.map(v => ({ stringValue: v })) 
                    } 
                } 
            })
        },
    };

    const response = await fetch(`${FIRESTORE_URL}?key=${FIREBASE_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(firestoreData),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to add announcement: ${errorData.error.message}`);
    }
    
    const newDoc = await response.json();
    return mapDocumentToAnnouncement(newDoc);
};

export const deleteAnnouncement = async (announcementId: string): Promise<{ success: boolean }> => {
  const deleteUrl = `${FIRESTORE_URL}/${announcementId}?key=${FIREBASE_API_KEY}`;

  const response = await fetch(deleteUrl, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json();
    console.error('Failed to delete announcement:', errorData);
    throw new Error(`Failed to delete announcement: ${errorData.error.message}`);
  }

  return { success: true };
};
