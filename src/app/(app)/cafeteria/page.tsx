
import { getWeekMenu } from '@/lib/cafeteria';
import { CafeteriaView } from '@/components/cafeteria/cafeteria-view';

export default async function CafeteriaPage() {
    const initialMenu = await getWeekMenu(new Date());

    return (
        <div className="p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Cafeteria Menu</h1>
                <p className="text-lg text-muted-foreground mb-8">See what's cooking this week at the school cafeteria.</p>
                <CafeteriaView initialMenu={initialMenu} />
            </div>
        </div>
    );
}
