
"use client";

import { useState, useEffect } from 'react';
import type { User, House, PointEvent } from '@/types';
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { HouseRace } from "@/components/houses/house-race";
import { RecentEvents } from "@/components/houses/recent-events";
import { getHouses } from "@/lib/houses";
import { getRecentPointEvents, getStudentLeaderboard } from "@/lib/points";
import { StudentLeaderboard } from "@/components/houses/student-leaderboard";
import { getUsers } from "@/lib/users";
import { AwardPointsDialog } from "@/components/houses/award-points-dialog";
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { BulkAwardDialog } from '@/components/houses/bulk-award-dialog';

export default function HousesPage() {
    const { user } = useAuth();
    const [houses, setHouses] = useState<House[]>([]);
    const [recentEvents, setRecentEvents] = useState<PointEvent[]>([]);
    const [studentLeaderboard, setStudentLeaderboard] = useState<User[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchData = async () => {
        setLoading(true);
        const [housesData, recentEventsData, leaderboardData, usersData] = await Promise.all([
            getHouses(),
            getRecentPointEvents(),
            getStudentLeaderboard(),
            getUsers()
        ]);
        setHouses(housesData);
        setRecentEvents(recentEventsData);
        setStudentLeaderboard(leaderboardData);
        setAllUsers(usersData);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handlePointsAwarded = () => {
        fetchData(); // Refetch all data
        router.refresh();
    };

    // You can add skeleton loaders here based on the `loading` state if desired

    return (
        <div className="p-4 md:p-8">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">House Points</h1>
                    <p className="text-lg text-muted-foreground mt-1">
                        Fostering community and positive behavior through healthy competition.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {user?.role === 'admin' && (
                        <BulkAwardDialog onPointsAwarded={handlePointsAwarded} houses={houses} />
                    )}
                    <AwardPointsDialog onPointsAwarded={handlePointsAwarded} />
                </div>
            </div>

            <div className="space-y-8">
                <HouseRace houses={houses} />
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    <StudentLeaderboard leaderboard={studentLeaderboard} houses={houses} />
                    <RecentEvents events={recentEvents} allUsers={allUsers} houses={houses} />
                </div>
            </div>
        </div>
    );
}
