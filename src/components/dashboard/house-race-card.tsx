
"use client";

import { useState, useEffect } from 'react';
import type { House } from "@/types";
import { getHouses } from "@/lib/houses";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Crown, Trophy } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import Link from 'next/link';
import { Progress } from '../ui/progress';

export function HouseRaceCard() {
    const [houses, setHouses] = useState<House[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const allHouses = await getHouses();
            setHouses(allHouses);
            setLoading(false);
        };
        fetchData();
    }, []);

    const maxPoints = Math.max(...houses.map(h => h.totalPoints), 1);

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <Trophy className="h-5 w-5 text-primary" />
                    House Race
                </CardTitle>
                <CardDescription>Current house point standings.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                {loading ? (
                    <div className="space-y-4">
                        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {houses.map((house, index) => (
                            <div key={house.id} className="space-y-1">
                                <div className="flex justify-between items-center text-sm">
                                    <h3 className="font-bold flex items-center gap-2" style={{ color: house.color }}>
                                        {index === 0 && <Crown className="h-4 w-4" />}
                                        {house.name}
                                    </h3>
                                    <p className="font-bold">{house.totalPoints} pts</p>
                                </div>
                                <Progress
                                    value={(house.totalPoints / maxPoints) * 100}
                                    style={{ '--color-primary': house.color } as React.CSSProperties}
                                    className="h-2 [&>div]:bg-[--color-primary]"
                                />
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
            <div className="p-6 pt-0">
                <Button asChild className="w-full" variant="outline">
                    <Link href="/houses">View Details</Link>
                </Button>
            </div>
        </Card>
    );
}
