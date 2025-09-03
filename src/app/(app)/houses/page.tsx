
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { HouseRace } from "@/components/houses/house-race";
import { RecentEvents } from "@/components/houses/recent-events";
import { getHouses } from "@/lib/houses";
import { getRecentPointEvents, getStudentLeaderboard } from "@/lib/points";
import { StudentLeaderboard } from "@/components/houses/student-leaderboard";
import { getUsers } from "@/lib/users";
import { AwardPointsDialog } from "@/components/houses/award-points-dialog";

export default async function HousesPage() {
    const [houses, recentEvents, studentLeaderboard, allUsers] = await Promise.all([
        getHouses(),
        getRecentPointEvents(),
        getStudentLeaderboard(),
        getUsers()
    ]);

    return (
        <div className="p-4 md:p-8">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">House Points</h1>
                    <p className="text-lg text-muted-foreground mt-1">
                        Fostering community and positive behavior through healthy competition.
                    </p>
                </div>
                <AwardPointsDialog />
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
