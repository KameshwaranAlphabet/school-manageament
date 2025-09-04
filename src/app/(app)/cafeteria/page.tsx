
import { getWeekMenu } from '@/lib/cafeteria';
import { CafeteriaClient } from '@/components/cafeteria/cafeteria-client';

export default async function CafeteriaPage() {
    const initialMenu = await getWeekMenu(new Date());

    return (
        <div className="p-4 md:p-8">
            <div className="mb-6">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Cafeteria Menu</h1>
                <p className="text-lg text-muted-foreground mt-1">
                    See what's cooking this week at the school cafeteria.
                </p>
            </div>
            <CafeteriaClient initialMenu={initialMenu} />
        </div>
    );
}
