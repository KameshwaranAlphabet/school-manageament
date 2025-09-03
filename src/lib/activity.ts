

import { faker } from '@faker-js/faker';
import type { Activity, ActivityType, AnnouncementTargetType, Department } from '@/types';
import { getUsers } from './users';

let mockActivities: Activity[] = [];

const generateActivities = async () => {
    if (mockActivities.length > 0) return;

    const users = await getUsers();
    const activities: Activity[] = [];
    const activityTypes: ActivityType[] = ['user', 'announcement', 'event', 'class'];
    const departments: Department[] = ['EYP', 'PYP', 'MYP', 'DP'];
    const targetTypes: AnnouncementTargetType[] = ['school', 'grade', 'department'];

    const activityTextTemplates: Record<ActivityType, string[]> = {
        user: [
            'added a new student: ',
            'registered a new parent: ',
            'updated the profile of: ',
        ],
        announcement: [
            'posted a new announcement: "',
            'updated an announcement: "',
        ],
        event: [
            'created a new event: "',
            'updated an event: "',
            'cancelled an event: "',
        ],
        class: [
            'created a new class: ',
            'assigned a teacher to: ',
            'updated student roster for: ',
        ]
    };
    
    const sampleEventTitles = ["School Science Fair", "Annual Sports Day", "Parent-Teacher Conference", "Book Fair", "Art Exhibition"];
    const sampleClassSubjects = ["Mathematics", "Science", "History", "English", "Art", "Physical Education"];


    for (let i = 0; i < 20; i++) {
        const user = faker.helpers.arrayElement(users.filter(u => u.role === 'admin' || u.role === 'staff'));
        const type = faker.helpers.arrayElement(activityTypes);
        
        let text = faker.helpers.arrayElement(activityTextTemplates[type]);
        let target: Activity['target'] | undefined;
        
        if (type === 'user') {
            text += faker.person.fullName();
        } else if (type === 'announcement' || type === 'event') {
            text += faker.helpers.arrayElement(sampleEventTitles) + '"';
            const tt = faker.helpers.arrayElement(targetTypes);
            let tv: string | Department | undefined;
            if (tt === 'grade') tv = `Grade ${faker.number.int({ min: 1, max: 12 })}`;
            if (tt === 'department') tv = faker.helpers.arrayElement(departments);
            target = { type: tt, value: tv };

        } else if (type === 'class') {
            text += `Grade ${faker.number.int({min: 1, max: 12})} ${faker.helpers.arrayElement(sampleClassSubjects)}`;
        }

        activities.push({
            id: faker.string.uuid(),
            type,
            text,
            timestamp: faker.date.recent({ days: 7 }),
            userName: user.name,
            userAvatar: user.avatarUrl || '',
            target,
        });
    }

    mockActivities = activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};


export const getActivities = async (): Promise<Activity[]> => {
    if (mockActivities.length === 0) {
        await generateActivities();
    }
    return Promise.resolve(mockActivities);
};
