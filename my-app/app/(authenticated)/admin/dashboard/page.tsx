"use client"

import { SectionCards } from "@/components/section-cards"
import TableUser from "./_components/tableUsers"
import axios from "axios";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import TableCategory from "./_components/tableCategory";
import TableBooks from "./_components/tableBooks";
import AddUserButton from "./_components/addUser";
import AddCategoryButton from "./_components/addCategory";
import AddBookButton from "./_components/addBook";

export default function Page() {
  

  return (
    <>

      <SectionCards />
      <Tabs defaultValue="users" className="w-[100%] px-6">
        <TabsList>
          <TabsTrigger value="users">Usuários</TabsTrigger>
          <TabsTrigger value="books">Livros</TabsTrigger>
          <TabsTrigger value="categories">Categorias</TabsTrigger>
          <TabsTrigger value="loans">Empréstimos</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <div className="mx-5">
              <AddUserButton />
            </div>
            <div className="mx-5">
              <TableUser />
            </div> 
          </Card>
        </TabsContent>

        <TabsContent value="books">
          <Card>
            <div className="mx-5">
              <AddBookButton />
            </div>

            <div className="mx-5">
              <TableBooks />
            </div> 
          </Card>
        </TabsContent>
        <TabsContent value="categories">
          <Card>
            <div className="mx-5">
              <AddCategoryButton />
            </div>

            <div className="mx-5">
              <TableCategory />
            </div> 
          </Card>
        </TabsContent>
        <TabsContent value="loans">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
              <CardDescription>
                Manage your account preferences and options. Customize your
                experience to fit your needs.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Configure notifications, security, and themes.
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>         
    </>
  )
}
