
import { getHouses } from "@/lib/houses";
import { getRecentPointEvents, getStudentLeaderboard } from "@/lib/points";
import { getUsers } from "@/lib/users";
import { HousesClient } from "@/components/houses/houses-client";

export default async function HousesPage() {
    const [houses, recentEvents, studentLeaderboard, allUsers] = await Promise.all([
        getHouses(),
        getRecentPointEvents(20),
        getStudentLeaderboard(),
        getUsers()
    ]);

    return (
       <HousesClient
            initialHouses={houses}
            initialRecentEvents={recentEvents}
            initialStudentLeaderboard={studentLeaderboard}
            initialAllUsers={allUsers}
       />
    );
}
