import { getUsers } from "@/lib/users";
import { UsersClient } from "@/components/users/users-client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Book, Link2, Notebook, School2 } from "lucide-react";
import { ParentStudentMappingClient } from "@/components/parent-student-mapping/parent-student-mapping-client";
import { getParentStudentMappings } from "@/lib/parent-student-mapping";
import { ClassesClient } from "@/components/classes/classes-client";
import { getClasses } from "@/lib/classes";
import { getSubjects } from "@/lib/subjects";
import { getRooms } from "@/lib/rooms";
import { SubjectsClient } from "@/components/setup/subjects-client";
import { RoomsClient } from "@/components/setup/rooms-client";


export default async function UsersPage() {
    const [
        initialUsers, 
        initialMappings, 
        initialClasses, 
        initialSubjects, 
        initialRooms
    ] = await Promise.all([
        getUsers(),
        getParentStudentMappings(),
        getClasses(),
        getSubjects(),
        getRooms(),
    ]);

    return (
        <div className="p-4 md:p-8 flex flex-col h-full">
            <div>
                <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">School Setup</h1>
                <p className="mb-8 text-muted-foreground">
                    Manage users, classes, parent-student relationships, subjects, and rooms.
                </p>
            </div>

            <Tabs defaultValue="users" className="flex flex-col flex-grow">
                <TabsList className="grid w-full grid-cols-1 md:grid-cols-5 md:w-auto">
                    <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" />Users</TabsTrigger>
                    <TabsTrigger value="classes"><Book className="mr-2 h-4 w-4" />Classes</TabsTrigger>
                    <TabsTrigger value="mapping"><Link2 className="mr-2 h-4 w-4" />Parent-Student</TabsTrigger>
                    <TabsTrigger value="subjects"><Notebook className="mr-2 h-4 w-4" />Subjects</TabsTrigger>
                    <TabsTrigger value="rooms"><School2 className="mr-2 h-4 w-4" />Rooms</TabsTrigger>
                </TabsList>
                <div className="flex-grow overflow-y-auto mt-4">
                    <TabsContent value="users">
                        <UsersClient initialUsers={initialUsers} />
                    </TabsContent>
                    <TabsContent value="classes">
                        <ClassesClient 
                            initialClasses={initialClasses} 
                            initialUsers={initialUsers}
                        />
                    </TabsContent>
                    <TabsContent value="mapping">
                    <ParentStudentMappingClient 
                            initialUsers={initialUsers} 
                            initialMappings={initialMappings} 
                        />
                    </TabsContent>
                    <TabsContent value="subjects">
                        <SubjectsClient initialSubjects={initialSubjects} />
                    </TabsContent>
                     <TabsContent value="rooms">
                        <RoomsClient initialRooms={initialRooms} />
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
