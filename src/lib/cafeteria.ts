
import { faker } from '@faker-js/faker';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay, parse } from 'date-fns';
import type { CafeteriaMenu, Meal } from '@/types';

// In-memory cache for generated weekly menus
const menuCache = new Map<string, CafeteriaMenu[]>();

const mealIcons = [
    'croissant', 'lunch-box', 'apple', 'sandwich', 'salad', 
    'soup', 'pizza-slice', 'cookie', 'milk-carton', 'juice-box'
];

const sampleSnacks = ["Apple Slices & Crackers", "Yogurt with Berries", "Cheese Sticks and Grapes", "Pretzels with Hummus", "Fruit Salad Cup"];
const sampleLunches = ["Pasta with Tomato Sauce & Side Salad", "Chicken Nuggets with Mashed Potatoes", "Vegetable Soup and Bread Roll", "Turkey and Cheese Sandwich", "Bean and Rice Bowl"];


const generateMenuForDate = (date: Date): CafeteriaMenu => {
    return {
        date,
        meals: [
            {
                id: faker.string.uuid(),
                type: 'Morning Snack',
                description: faker.helpers.arrayElement(sampleSnacks),
                icon: faker.helpers.arrayElement(mealIcons),
            },
            {
                id: faker.string.uuid(),
                type: 'Lunch',
                description: faker.helpers.arrayElement(sampleLunches),
                icon: faker.helpers.arrayElement(mealIcons),
            },
        ],
    };
};

const getOrGenerateWeekMenu = (date: Date): CafeteriaMenu[] => {
    const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday
    const weekKey = format(start, 'yyyy-MM-dd');

    if (menuCache.has(weekKey)) {
        return menuCache.get(weekKey)!;
    }

    const end = endOfWeek(date, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start, end }).slice(0, 5); // Mon-Fri

    const newWeekMenu = weekDays.map(day => {
        // Only generate menu if one doesn't exist from a previous update
         const existingMenu = [...menuCache.values()].flat().find(m => isSameDay(m.date, day));
         return existingMenu || generateMenuForDate(day);
    });

    menuCache.set(weekKey, newWeekMenu);
    return newWeekMenu;
};

export const getWeekMenu = async (date: Date): Promise<CafeteriaMenu[]> => {
    const weekMenu = getOrGenerateWeekMenu(date);
    return Promise.resolve(weekMenu);
};

export const getTodaysMenu = async (): Promise<CafeteriaMenu | null> => {
    const today = new Date();
    const weekMenu = getOrGenerateWeekMenu(today);
    const todayMenu = weekMenu.find(menu => isSameDay(menu.date, today));
    return Promise.resolve(todayMenu || null);
};

export const updateMenu = async (date: Date, meals: Omit<Meal, 'id'>[]): Promise<CafeteriaMenu> => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    const weekKey = format(start, 'yyyy-MM-dd');
    
    let weekMenu = getOrGenerateWeekMenu(date);
    let menuForDay = weekMenu.find(m => isSameDay(m.date, date));

    const mealsWithIds: Meal[] = meals.map(m => ({ ...m, id: faker.string.uuid() }));

    if (menuForDay) {
        menuForDay.meals = mealsWithIds;
    } else {
        menuForDay = { date, meals: mealsWithIds };
        weekMenu.push(menuForDay);
        weekMenu.sort((a,b) => a.date.getTime() - b.date.getTime());
    }

    menuCache.set(weekKey, weekMenu);
    
    return Promise.resolve(menuForDay);
};

export const deleteMenu = async (date: Date): Promise<{ success: boolean }> => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    const weekKey = format(start, 'yyyy-MM-dd');
    
    if (menuCache.has(weekKey)) {
        let weekMenu = menuCache.get(weekKey)!;
        const menuForDay = weekMenu.find(m => isSameDay(m.date, date));
        if (menuForDay) {
            // Instead of deleting, just clear the meals
            menuForDay.meals = [];
            menuCache.set(weekKey, weekMenu);
            return Promise.resolve({ success: true });
        }
    }
    return Promise.resolve({ success: false });
};
