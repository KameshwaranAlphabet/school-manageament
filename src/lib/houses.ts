
import { faker } from '@faker-js/faker';
import type { House, User } from '@/types';
import { getUsers } from './users';
import { getRecentPointEvents } from './points'; // We call this to ensure points are generated

let mockHouses: House[] = [
    { id: 'house-1', name: 'Centaur', color: '#32620F', totalPoints: 0 },
    { id: 'house-2', name: 'Pegasus', color: '#145DA0', totalPoints: 0 },
    { id: 'house-3', name: 'Phoenix', color: '#C4391C', totalPoints: 0 },
    { id: 'house-4', name: 'Sphinx', color: '#FFB800', totalPoints: 0 },
];

// This function assigns students to houses and should be run once.
let areStudentsAssigned = false;
const assignStudentsToHouses = async () => {
    if (areStudentsAssigned) return;
    
    // This ensures that the point generation logic runs before we do calculations.
    await getRecentPointEvents();

    const users = await getUsers();
    const students = users.filter(u => u.role === 'student');

    students.forEach((student, index) => {
        const house = mockHouses[index % mockHouses.length];
        student.houseId = house.id;
    });

    areStudentsAssigned = true;
};


export const getHouses = async (): Promise<House[]> => {
    if (!areStudentsAssigned) {
        await assignStudentsToHouses();
    }
    // Recalculate totals in case points were added
    const users = await getUsers();
    const students = users.filter(u => u.role === 'student');
    const basePoints = 10000;
    
    mockHouses.forEach(house => {
        const studentPoints = students
            .filter(s => s.houseId === house.id)
            .reduce((sum, s) => sum + (s.totalPoints || 0), 0);
        house.totalPoints = basePoints + studentPoints;
    });

    return Promise.resolve(mockHouses.sort((a,b) => b.totalPoints - a.totalPoints));
};
