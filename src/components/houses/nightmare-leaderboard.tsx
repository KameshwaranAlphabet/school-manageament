
"use client";

import type { User, House } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Ghost } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";
import { getUserInitials, getUserColor } from "@/lib/utils";

interface NightmareLeaderboardProps {
    leaderboard: User[];
    houses: House[];
}

export function NightmareLeaderboard({ leaderboard, houses }: NightmareLeaderboardProps) {

    const getHouseById = (id?: string) => houses.find(h => h.id === id);
    
    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Ghost className="h-6 w-6 text-purple-500" />
                    Nightmare of the House
                </CardTitle>
                <CardDescription>Students with the most deducted points.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col p-0">
                <div className="rounded-md border-b">
                     <Table>
                        <TableHeader>
                            <TableRow>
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
                                        <TableCell className="text-right font-semibold text-red-500">{student.totalPoints}</TableCell>
                                    </TableRow>
                                )
                            }) : (
                               <TableRow>
                                    <TableCell colSpan={2} className="h-24 text-center">
                                        No nightmares here! Everyone is on their best behavior.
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
