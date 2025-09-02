import { faker } from '@faker-js/faker';
import type { Announcement, AnnouncementTargetType, Department } from '@/types';

let mockAnnouncements: Announcement[] = [];

const generateAnnouncements = () => {
    if (mockAnnouncements.length > 0) return;

    const targetTypes: AnnouncementTargetType[] = ['school', 'grade', 'department'];
    const departments: Department[] = ['EYP', 'PYP', 'MYP', 'DP'];

    for (let i = 0; i < 15; i++) {
        const targetType = faker.helpers.arrayElement(targetTypes);
        let targetValue: string | Department | undefined;

        if (targetType === 'grade') {
            targetValue = `Grade ${faker.number.int({ min: 1, max: 12 })}`;
        } else if (targetType === 'department') {
            targetValue = faker.helpers.arrayElement(departments);
        }

        mockAnnouncements.push({
            id: faker.string.uuid(),
            title: faker.lorem.sentence(),
            content: faker.lorem.paragraphs(2),
            author: 'Admin User',
            createdAt: faker.date.recent(),
            targetType: targetType,
            targetValue: targetValue,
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
