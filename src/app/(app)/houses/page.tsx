
import { getHouses } from "@/lib/houses";
import { getRecentPointEvents, getStudentLeaderboard, getPointCriteria } from "@/lib/points";
import { getUsers } from "@/lib/users";
import { HousesClient } from "@/components/houses/houses-client";

export default async function HousesPage() {
    const [houses, recentEvents, studentLeaderboard, allUsers, criteria] = await Promise.all([
        getHouses(),
        getRecentPointEvents(20),
        getStudentLeaderboard(),
        getUsers(),
        getPointCriteria(),
    ]);

    return (
       <HousesClient
            initialHouses={houses}
            initialRecentEvents={recentEvents}
            initialStudentLeaderboard={studentLeaderboard}
            initialAllUsers={allUsers}
            initialCriteria={criteria}
       />
    );
}
