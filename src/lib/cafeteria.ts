
import { faker } from '@faker-js/faker';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay } from 'date-fns';
import type { CafeteriaMenu, Meal, MealType } from '@/types';

let mockWeeklyMenu: CafeteriaMenu[] = [];

const mealTypes: MealType[] = ['Morning Snack', 'Lunch'];

const generateMenuForDate = (date: Date): CafeteriaMenu => {
    return {
        date,
        meals: [
            {
                type: 'Morning Snack',
                description: faker.commerce.productName() + ' & ' + faker.commerce.productName(),
            },
            {
                type: 'Lunch',
                description: faker.lorem.words(3) + ' with ' + faker.lorem.words(2),
            },
        ],
    };
};

const initializeWeekMenu = (date: Date) => {
    if (mockWeeklyMenu.length > 0) return;

    const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday
    const end = endOfWeek(date, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start, end }).slice(0, 5); // Mon-Fri

    mockWeeklyMenu = weekDays.map(day => generateMenuForDate(day));
};

initializeWeekMenu(new Date());

export const getWeekMenu = async (date: Date): Promise<CafeteriaMenu[]> => {
    // In a real app, you would fetch based on the week of the given date.
    // For this mock, we'll just return the initialized week.
    return Promise.resolve(mockWeeklyMenu);
};

export const getTodaysMenu = async (): Promise<CafeteriaMenu | null> => {
    const today = new Date();
    const todayMenu = mockWeeklyMenu.find(menu => isSameDay(menu.date, today));
    return Promise.resolve(todayMenu || null);
};

export const updateMenu = async (date: Date, meals: Meal[]): Promise<CafeteriaMenu> => {
    const dateString = format(date, 'yyyy-MM-dd');
    let menuExists = false;

    const updatedMenu = mockWeeklyMenu.map(menu => {
        if (format(menu.date, 'yyyy-MM-dd') === dateString) {
            menuExists = true;
            return { ...menu, meals };
        }
        return menu;
    });

    if (!menuExists) {
        updatedMenu.push({ date, meals });
    }

    mockWeeklyMenu = updatedMenu.sort((a,b) => a.date.getTime() - b.date.getTime());
    
    const newMenu = mockWeeklyMenu.find(m => format(m.date, 'yyyy-MM-dd') === dateString);
    return Promise.resolve(newMenu!);
};

export const deleteMenu = async(date: Date): Promise<{ success: boolean }> => {
    const dateString = format(date, 'yyyy-MM-dd');
    const initialLength = mockWeeklyMenu.length;
    mockWeeklyMenu = mockWeeklyMenu.filter(menu => format(menu.date, 'yyyy-MM-dd') !== dateString);
    return Promise.resolve({ success: mockWeeklyMenu.length < initialLength });
}
