
"use client";

import { useState } from 'react';
import type { User, House, PointEvent, PointCriterion } from '@/types';
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { HouseRace } from "@/components/houses/house-race";
import { RecentEvents } from "@/components/houses/recent-events";
import { StudentLeaderboard } from "@/components/houses/student-leaderboard";
import { AwardPointsDialog } from "@/components/houses/award-points-dialog";
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { BulkAwardDialog } from '@/components/houses/bulk-award-dialog';
import { getHouses } from '@/lib/houses';
import { NightmareLeaderboard } from './nightmare-leaderboard';

interface HousesClientProps {
    initialHouses: House[];
    initialRecentEvents: PointEvent[];
    initialStudentLeaderboard: User[];
    initialNightmareLeaderboard: User[];
    initialAllUsers: User[];
    initialCriteria: PointCriterion[];
}

export function HousesClient({
    initialHouses,
    initialRecentEvents,
    initialStudentLeaderboard,
    initialNightmareLeaderboard,
    initialAllUsers,
    initialCriteria,
}: HousesClientProps) {
    const { user } = useAuth();
    const [houses, setHouses] = useState<House[]>(initialHouses);
    const router = useRouter();

    const handlePointsAwarded = async () => {
        // Instead of fetching everything, just refresh the server component props
        router.refresh();
    };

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
                    <AwardPointsDialog onPointsAwarded={handlePointsAwarded} allUsers={initialAllUsers} />
                </div>
            </div>

            <div className="space-y-8">
                <HouseRace houses={houses} />
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                        <StudentLeaderboard leaderboard={initialStudentLeaderboard} houses={houses} />
                        <NightmareLeaderboard leaderboard={initialNightmareLeaderboard} houses={houses} />
                    </div>
                    <div className="lg:col-span-1">
                        <RecentEvents 
                            events={initialRecentEvents} 
                            allUsers={initialAllUsers} 
                            houses={houses}
                            criteria={initialCriteria}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
