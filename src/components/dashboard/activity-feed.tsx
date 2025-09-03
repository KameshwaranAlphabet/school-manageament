
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { Users, Annoyed, Calendar, BookOpen } from "lucide-react";
import type { Activity, ActivityType } from "@/types";

const activityIcons: Record<ActivityType, React.ReactNode> = {
    user: <Users className="h-4 w-4" />,
    announcement: <Annoyed className="h-4 w-4" />,
    event: <Calendar className="h-4 w-4" />,
    class: <BookOpen className="h-4 w-4" />,
};

const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
}

interface ActivityFeedProps {
    activities: Activity[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
                {activities.length > 0 ? (
                    <ul className="space-y-4">
                        {activities.slice(0, 5).map(activity => (
                            <li key={activity.id} className="flex items-start gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={activity.userAvatar} />
                                        <AvatarFallback>{getInitials(activity.userName)}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-muted-foreground">
                                        <span className="font-semibold text-foreground">{activity.userName}</span> {activity.text}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                                    </p>
                                </div>
                                <div className="text-muted-foreground">
                                    {activityIcons[activity.type]}
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">No recent activity.</p>
                )}
            </CardContent>
        </Card>
    );
}
