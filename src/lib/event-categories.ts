
import { faker } from '@faker-js/faker';
import type { EventCategory } from '@/types';

let mockCategories: EventCategory[] = [
    { id: 'cat-1', name: 'School', color: '#3b82f6' },
    { id: 'cat-2', name: 'Class', color: '#22c55e' },
    { id: 'cat-3', name: 'Holiday', color: '#eab308' },
    { id: 'cat-4', name: 'Exam', color: '#ef4444' },
    { id: 'cat-5', name: 'Other', color: '#8b5cf6' },
];


export const getEventCategories = async (): Promise<EventCategory[]> => {
    return Promise.resolve(mockCategories);
};

export const addEventCategory = async (category: Omit<EventCategory, 'id'>): Promise<EventCategory> => {
    const newCategory: EventCategory = { 
        ...category, 
        id: faker.string.uuid(),
    };
    mockCategories = [newCategory, ...mockCategories];
    return Promise.resolve(newCategory);
};

export const updateEventCategory = async (updatedCategory: EventCategory): Promise<EventCategory> => {
    mockCategories = mockCategories.map(c => c.id === updatedCategory.id ? updatedCategory : c);
    return Promise.resolve(updatedCategory);
};

export const deleteEventCategory = async (categoryId: string): Promise<{ success: boolean }> => {
    const initialLength = mockCategories.length;
    mockCategories = mockCategories.filter(c => c.id !== categoryId);
    return Promise.resolve({ success: mockCategories.length < initialLength });
};
