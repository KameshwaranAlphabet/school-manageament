
import { faker } from '@faker-js/faker';
import type { Room } from '@/types';

let mockRooms: Room[] = [
    { id: 'room-1', name: 'Classroom 1A' },
    { id: 'room-2', name: 'Classroom 1B' },
    { id: 'room-3', name: 'Classroom 2A' },
    { id: 'room-4', name: 'Classroom 2B' },
    { id: 'room-5', name: 'Classroom 3A' },
    { id: 'room-6', name: 'Classroom 3B' },
    { id: 'room-7', name: 'Physics Lab' },
    { id: 'room-8', name: 'Chemistry Lab' },
    { id: 'room-9', name: 'Biology Lab' },
    { id: 'room-10', name: 'Computer Lab 1' },
    { id: 'room-11', name: 'Computer Lab 2' },
    { id: 'room-12', name: 'Library' },
    { id: 'room-13', name: 'Art Studio' },
    { id: 'room-14', name: 'Music Room' },
    { id: 'room-15', name: 'Auditorium (AV Room)' },
];

export const getRooms = async (): Promise<Room[]> => {
    return Promise.resolve(mockRooms.sort((a, b) => a.name.localeCompare(b.name)));
};

export const addRoom = async (name: string): Promise<Room> => {
    const newRoom: Room = {
        id: faker.string.uuid(),
        name,
    };
    mockRooms.push(newRoom);
    return Promise.resolve(newRoom);
};

export const updateRoom = async (updatedRoom: Room): Promise<Room> => {
    mockRooms = mockRooms.map(r => r.id === updatedRoom.id ? updatedRoom : r);
    return Promise.resolve(updatedRoom);
};

export const deleteRoom = async (roomId: string): Promise<{ success: boolean }> => {
    const initialLength = mockRooms.length;
    mockRooms = mockRooms.filter(r => r.id !== roomId);
    return Promise.resolve({ success: mockRooms.length < initialLength });
};
