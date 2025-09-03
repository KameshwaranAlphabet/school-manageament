

import { faker } from '@faker-js/faker';
import type { SchoolEvent, EventCategory, EventAudience } from '@/types';
import { addDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';
import { getEventCategories } from './event-categories';

let mockEvents: SchoolEvent[] = [];

const sampleEventTitles = [
    "Mid-term Exam: Mathematics",
    "Final Exam: English Literature",
    "School Assembly",
    "Guest Lecture on Environmental Science",
    "Field Trip to the Museum",
    "No School - Public Holiday",
    "Staff Professional Development Day",
    "Science Project Submissions Due",
    "Charity Bake Sale",
    "Poetry Reading Competition"
];


const generateEvents = async () => {
  if (mockEvents.length > 0) return;

  const events: SchoolEvent[] = [];
  const today = new Date();
  const monthStart = startOfMonth(today);

  const categories = await getEventCategories();
  const userIds = ['user-admin-01', 'user-staff-01'];
  const audiences: EventAudience[] = ['school', 'staff', 'student_parent'];

  for (let i = 0; i < 50; i++) {
    const startDate = faker.date.between({ from: addDays(monthStart, -30), to: addDays(monthStart, 60) });
    const allDay = Math.random() > 0.5;
    const endDate = allDay ? startDate : faker.date.between({ from: startDate, to: addDays(startDate, 0) });
    
    // Ensure there's at least one audience
    const eventAudiences = faker.helpers.arrayElements(audiences, { min: 1, max: 3 });

    events.push({
      id: faker.string.uuid(),
      title: faker.helpers.arrayElement(sampleEventTitles),
      description: faker.lorem.paragraph(),
      start: startDate,
      end: endDate,
      allDay: allDay,
      categoryId: faker.helpers.arrayElement(categories).id,
      createdBy: faker.helpers.arrayElement(userIds),
      audience: eventAudiences,
    });
  }
  mockEvents = events;
};

// We will call this inside getEvents to ensure data is generated.
export const getEvents = async (): Promise<SchoolEvent[]> => {
  if (mockEvents.length === 0) {
    await generateEvents();
  }
  return Promise.resolve(mockEvents);
};

export const addEvent = async (event: Omit<SchoolEvent, 'id'>): Promise<SchoolEvent> => {
  const newEvent: SchoolEvent = { ...event, id: faker.string.uuid() };
  mockEvents.push(newEvent);
  return Promise.resolve(newEvent);
};

export const updateEvent = async (updatedEvent: SchoolEvent): Promise<SchoolEvent> => {
  mockEvents = mockEvents.map(event => event.id === updatedEvent.id ? updatedEvent : event);
  return Promise.resolve(updatedEvent);
};

export const deleteEvent = async (eventId: string): Promise<{ success: boolean }> => {
  const initialLength = mockEvents.length;
  mockEvents = mockEvents.filter(event => event.id !== eventId);
  return Promise.resolve({ success: mockEvents.length < initialLength });
};
