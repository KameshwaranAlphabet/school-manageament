
"use client";

import type { User, House } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Medal } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";
import { getUserInitials, getUserColor } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface StudentLeaderboardProps {
    leaderboard: User[];
    houses: House[];
}

export function StudentLeaderboard({ leaderboard, houses }: StudentLeaderboardProps) {

    const getHouseById = (id?: string) => houses.find(h => h.id === id);
    
    const medalColors = ["text-amber-400", "text-slate-400", "text-amber-600"];

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Medal className="h-6 w-6 text-amber-500" />
                    Top Students
                </CardTitle>
                <CardDescription>Top students based on points earned.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col p-0">
                <div className="border-b">
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">Rank</TableHead>
                                <TableHead>Student</TableHead>
                                <TableHead className="text-right">Points</TableHead>
                            </TableRow>
                        </TableHeader>
                    </Table>
                </div>
                <ScrollArea className="flex-grow h-[300px]">
                    <Table>
                        <TableBody>
                            {leaderboard.length > 0 ? leaderboard.map((student, index) => {
                                const house = getHouseById(student.houseId);
                                return (
                                    <TableRow key={student.id}>
                                        <TableCell className="font-bold text-lg text-center w-12">
                                            {index < 3 ? (
                                                <Medal className={cn(
                                                    "h-6 w-6 inline-block animate-pulse [filter:drop-shadow(0_0_3px_currentColor)]", 
                                                    medalColors[index]
                                                )} 
                                                style={{animationDuration: `${1.5 + index * 0.5}s`}}
                                                />
                                            ) : (
                                                index + 1
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-9 w-9">
                                                    <AvatarImage src={student.avatarUrl} alt={student.name} />
                                                    <AvatarFallback className={getUserColor(student.name)}>{getUserInitials(student.name)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-medium">{student.name}</p>
                                                    <p className="text-sm" style={{ color: house?.color }}>{house?.name}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-semibold text-green-500">+{student.totalPoints}</TableCell>
                                    </TableRow>
                                )
                            }) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center">
                                        No students on the leaderboard yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
