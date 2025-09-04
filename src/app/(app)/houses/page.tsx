
import { getHouses } from "@/lib/houses";
import { getRecentPointEvents, getStudentLeaderboard, getPointCriteria, getStudentNightmareLeaderboard } from "@/lib/points";
import { getUsers } from "@/lib/users";
import { HousesClient } from "@/components/houses/houses-client";

export default async function HousesPage() {
    const [
        houses, 
        recentEvents, 
        studentLeaderboard, 
        allUsers, 
        criteria,
        nightmareLeaderboard,
    ] = await Promise.all([
        getHouses(),
        getRecentPointEvents(20),
        getStudentLeaderboard(),
        getUsers(),
        getPointCriteria(),
        getStudentNightmareLeaderboard(),
    ]);

    return (
       <HousesClient
            initialHouses={houses}
            initialRecentEvents={recentEvents}
            initialStudentLeaderboard={studentLeaderboard}
            initialNightmareLeaderboard={nightmareLeaderboard}
            initialAllUsers={allUsers}
            initialCriteria={criteria}
       />
    );
}
