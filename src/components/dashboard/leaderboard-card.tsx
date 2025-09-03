
"use client";

import { useState, useEffect } from 'react';
import type { User, House } from "@/types";
import { getStudentLeaderboard } from "@/lib/points";
import { getHouses } from "@/lib/houses";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Medal } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import Link from 'next/link';
import { TrendingUp } from 'lucide-react';

const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';
const medalColors = ["text-amber-400", "text-slate-400", "text-amber-600"];

export function LeaderboardCard() {
    const [leaderboard, setLeaderboard] = useState<User[]>([]);
    const [houses, setHouses] = useState<House[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [board, allHouses] = await Promise.all([
                getStudentLeaderboard(5), // Limit to top 5 for dashboard
                getHouses()
            ]);
            setLeaderboard(board);
            setHouses(allHouses);
            setLoading(false);
        };
        fetchData();
    }, []);

    const getHouseById = (id?: string) => houses.find(h => h.id === id);

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Points Leaderboard
                </CardTitle>
                <CardDescription>Top 5 students with the most house points.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                {loading ? (
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                    </div>
                ) : (
                    <ul className="space-y-4">
                       {leaderboard.map((student, index) => {
                           const house = getHouseById(student.houseId);
                           return (
                               <li key={student.id} className="flex items-center gap-4">
                                   <div className="font-bold text-lg w-6 text-center">
                                       {index < 3 ? (
                                           <Medal className={`h-6 w-6 inline-block ${medalColors[index]}`} />
                                       ) : (
                                           index + 1
                                       )}
                                   </div>
                                   <Avatar className="h-10 w-10">
                                       <AvatarImage src={student.avatarUrl} alt={student.name} />
                                       <AvatarFallback>{getInitials(student.name)}</AvatarFallback>
                                   </Avatar>
                                   <div className="flex-1">
                                       <p className="font-medium">{student.name}</p>
                                       <p className="text-sm" style={{ color: house?.color }}>{house?.name}</p>
                                   </div>
                                   <div className="font-semibold text-lg">{student.totalPoints}</div>
                               </li>
                           )
                       })}
                    </ul>
                )}
            </CardContent>
            <div className="p-6 pt-0">
                <Button asChild className="w-full" variant="outline">
                    <Link href="/houses">View Full Leaderboard</Link>
                </Button>
            </div>
        </Card>
    );
}
