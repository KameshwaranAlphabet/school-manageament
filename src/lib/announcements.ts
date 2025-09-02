import { faker } from '@faker-js/faker';
import type { Announcement } from '@/types';

let mockAnnouncements: Announcement[] = [];

const generateAnnouncements = () => {
    if (mockAnnouncements.length > 0) return;

    for (let i = 0; i < 5; i++) {
        mockAnnouncements.push({
            id: faker.string.uuid(),
            title: faker.lorem.sentence(),
            content: faker.lorem.paragraphs(2),
            author: 'Admin User',
            createdAt: faker.date.recent(),
        });
    }
    // Sort by most recent
    mockAnnouncements.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

generateAnnouncements();

export const getAnnouncements = async (): Promise<Announcement[]> => {
    return Promise.resolve(mockAnnouncements);
};

export const addAnnouncement = async (announcement: Omit<Announcement, 'id' | 'createdAt'>): Promise<Announcement> => {
    const newAnnouncement: Announcement = { 
        ...announcement, 
        id: faker.string.uuid(),
        createdAt: new Date(),
    };
    mockAnnouncements = [newAnnouncement, ...mockAnnouncements];
    return Promise.resolve(newAnnouncement);
};

export const deleteAnnouncement = async (announcementId: string): Promise<{ success: boolean }> => {
    const initialLength = mockAnnouncements.length;
    mockAnnouncements = mockAnnouncements.filter(a => a.id !== announcementId);
    return Promise.resolve({ success: mockAnnouncements.length < initialLength });
};
