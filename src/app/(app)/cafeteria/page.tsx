
import { getWeekMenu } from '@/lib/cafeteria';
import { CafeteriaView } from '@/components/cafeteria/cafeteria-view';
import { Card } from '@/components/ui/card';

export default async function CafeteriaPage() {
    const initialMenu = await getWeekMenu(new Date());

    return (
        <div className="p-4 md:p-8 flex flex-col items-center justify-center">
            <div className="w-full max-w-7xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Cafeteria Menu</h1>
                    <p className="text-lg text-muted-foreground">See what's cooking this week at the school cafeteria.</p>
                </div>
                <Card className="shadow-2xl">
                    <CafeteriaView initialMenu={initialMenu} />
                </Card>
            </div>
        </div>
    );
}
