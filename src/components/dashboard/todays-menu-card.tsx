
"use client"

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getTodaysMenu } from '@/lib/cafeteria';
import type { CafeteriaMenu } from '@/types';
import { Skeleton } from '../ui/skeleton';
import { Salad } from 'lucide-react';

export function TodaysMenuCard() {
    const [menu, setMenu] = useState<CafeteriaMenu | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMenu = async () => {
            setLoading(true);
            const todaysMenu = await getTodaysMenu();
            setMenu(todaysMenu);
            setLoading(false);
        };
        fetchMenu();
    }, []);

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Salad className="h-5 w-5 text-primary" />
                        Today's Menu
                    </CardTitle>
                    <CardDescription>A taste of what's cooking today.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Skeleton className="h-5 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-5 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                     <Skeleton className="h-10 w-full mt-4" />
                </CardContent>
            </Card>
        );
    }
    
    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Salad className="h-5 w-5 text-primary" />
                    Today's Menu
                </CardTitle>
                <CardDescription>A taste of what's cooking today.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                {menu && menu.meals.length > 0 ? (
                    menu.meals.map(meal => (
                        <div key={meal.type} className="space-y-1">
                            <h4 className="font-semibold flex items-center gap-2 text-primary">
                                 <Image 
                                    src={`/icons/meals/${meal.icon || 'salad'}.svg`} 
                                    alt={meal.icon || 'meal icon'} 
                                    width={20} 
                                    height={20} 
                                    unoptimized
                                />
                                {meal.type}
                            </h4>
                            <p className="text-sm text-muted-foreground pl-7 truncate">{meal.description}</p>
                        </div>
                    ))
                ) : (
                    <div className="text-center text-muted-foreground py-6">
                        <p>No menu posted for today.</p>
                    </div>
                )}
            </CardContent>
            <div className="p-6 pt-0">
                 <Button asChild className="w-full">
                    <Link href="/cafeteria">View Full Week Menu</Link>
                </Button>
            </div>
        </Card>
    );
}
