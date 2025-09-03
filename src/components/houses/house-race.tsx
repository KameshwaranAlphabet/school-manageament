
"use client";

import type { House } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Crown, Trophy } from "lucide-react";

interface HouseRaceProps {
    houses: House[];
}

export function HouseRace({ houses }: HouseRaceProps) {

    const maxPoints = Math.max(...houses.map(h => h.totalPoints), 1);

    return (
        <Card className="shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-6 w-6 text-amber-500" />
                    The House Race
                </CardTitle>
                <CardDescription>
                    Current standings for the house point totals.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
                    {houses.map((house, index) => (
                        <div key={house.id} className="space-y-2">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: house.color }}>
                                    {index === 0 && <Crown className="h-5 w-5" />}
                                    {house.name}
                                </h3>
                                <p className="font-bold text-lg">{house.totalPoints} pts</p>
                            </div>
                            <Progress 
                                value={(house.totalPoints / maxPoints) * 100}
                                style={{
                                    '--color-primary': house.color,
                                } as React.CSSProperties } 
                                className="h-3 [&>div]:bg-[--color-primary]"
                             />
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
