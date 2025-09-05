
'use server';

import { startOfWeek, endOfWeek, format, isSameDay } from 'date-fns';
import type { CafeteriaMenu, Meal } from '@/types';
import { faker } from '@faker-js/faker';

// Firestore connection details
const projectId = 'myalphabet-app';
const collection = 'Cafeteria';
const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
const FIREBASE_API_KEY = "AIzaSyBlKA38S0QKvNpTMeW25hG8gV9fqw7wahY";

// Helper function to map Firestore document to CafeteriaMenu type
const mapDocumentToMenu = (doc: any): CafeteriaMenu => {
    const fields = doc.fields;
    return {
        date: new Date(fields.date.timestampValue),
        meals: fields.meals?.arrayValue?.values?.map((mealValue: any) => ({
            id: mealValue.mapValue.fields.id?.stringValue || faker.string.uuid(),
            type: mealValue.mapValue.fields.type?.stringValue || 'Meal',
            description: mealValue.mapValue.fields.description?.stringValue || '',
            icon: mealValue.mapValue.fields.icon?.stringValue || 'salad',
        })) || [],
    };
};

export const getWeekMenu = async (date: Date): Promise<CafeteriaMenu[]> => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    const end = endOfWeek(date, { weekStartsOn: 1 });
    
    const query = {
        structuredQuery: {
            from: [{ collectionId: collection }],
            where: {
                compositeFilter: {
                    op: 'AND',
                    filters: [
                        {
                            fieldFilter: {
                                field: { fieldPath: 'date' },
                                op: 'GREATER_THAN_OR_EQUAL',
                                value: { timestampValue: start.toISOString() }
                            }
                        },
                        {
                            fieldFilter: {
                                field: { fieldPath: 'date' },
                                op: 'LESS_THAN_OR_EQUAL',
                                value: { timestampValue: end.toISOString() }
                            }
                        }
                    ]
                }
            },
            orderBy: [{ field: { fieldPath: 'date' }, direction: 'ASCENDING' }]
        }
    };
    
    try {
        const response = await fetch(`${FIRESTORE_URL}:runQuery?key=${FIREBASE_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(query),
            cache: 'no-store',
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch menu: ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!Array.isArray(data)) {
            return [];
        }

        // The query response contains objects that are either documents or metadata. We only want the documents.
        const menus = data
            .filter((item: any) => item.document)
            .map((item: any) => mapDocumentToMenu(item.document));
        return menus;
    } catch (error) {
        console.error('Error fetching week menu from Firestore:', error);
        return [];
    }
};

export const getTodaysMenu = async (): Promise<CafeteriaMenu | null> => {
    const today = new Date();
    const weekMenu = await getWeekMenu(today);
    const todayMenu = weekMenu.find(menu => isSameDay(menu.date, today));
    return todayMenu || null;
};

export const updateMenu = async (date: Date, meals: Omit<Meal, 'id'>[]): Promise<CafeteriaMenu> => {
    const documentId = format(date, 'yyyy-MM-dd');
    const updateUrl = `${FIRESTORE_URL}/${collection}/${documentId}?key=${FIREBASE_API_KEY}`;

    const mealsWithIds: Meal[] = meals.map(m => ({ ...m, id: m.id || faker.string.uuid() }));
    
    const firestoreData = {
        fields: {
            date: { timestampValue: date.toISOString() },
            meals: {
                arrayValue: {
                    values: mealsWithIds.map(meal => ({
                        mapValue: {
                            fields: {
                                id: { stringValue: meal.id },
                                type: { stringValue: meal.type },
                                description: { stringValue: meal.description },
                                icon: { stringValue: meal.icon },
                            }
                        }
                    }))
                }
            }
        }
    };

    const response = await fetch(updateUrl, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(firestoreData),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to update menu: ${errorData.error.message}`);
    }
    
    const newDoc = await response.json();
    return mapDocumentToMenu(newDoc);
};

export const deleteMenu = async (date: Date): Promise<{ success: boolean }> => {
    const documentId = format(date, 'yyyy-MM-dd');
    const deleteUrl = `${FIRESTORE_URL}/${collection}/${documentId}?key=${FIREBASE_API_KEY}`;
    
    // In Firestore, deleting a document and it not existing are functionally similar for our use case.
    // We can also just update it with empty meals to "clear" it.
    await updateMenu(date, []);
    
    return Promise.resolve({ success: true });
};
