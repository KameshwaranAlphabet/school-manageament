"use client";

import type { User, ParentStudentMapping } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ParentStudentMappingTableProps {
  students: User[];
  users: User[]; // All users to find parent names
  mappings: ParentStudentMapping[];
  onManageParents: (student: User) => void;
}

export function ParentStudentMappingTable({ students, users, mappings, onManageParents }: ParentStudentMappingTableProps) {
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('');
    }

    const getParentName = (parentId: string) => {
        return users.find(u => u.id === parentId)?.name || 'Unknown Parent';
    }

    const getParentsForStudent = (studentId: string) => {
        return mappings.find(m => m.studentId === studentId)?.parentIds || [];
    }

  return (
    <div className="rounded-md border">
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Linked Parents</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {students.map((student) => {
                    const parentIds = getParentsForStudent(student.id);
                    return (
                        <TableRow key={student.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={student.avatarUrl} alt={student.name} />
                                        <AvatarFallback>{getInitials(student.name)}</AvatarFallback>
                                    </Avatar>
                                    <span className="font-medium">{student.name}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-wrap gap-1">
                                    {parentIds.length > 0 ? (
                                        parentIds.map(pid => (
                                            <Badge key={pid} variant="secondary">{getParentName(pid)}</Badge>
                                        ))
                                    ) : (
                                        <span className="text-muted-foreground text-sm">No parents linked</span>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="outline" size="sm" onClick={() => onManageParents(student)}>
                                    Manage Parents
                                </Button>
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    </div>
  );
}
