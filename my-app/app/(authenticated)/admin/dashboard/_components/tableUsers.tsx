"use client"

import { MoreHorizontalIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { useEffect, useState } from "react"
import api from "@/lib/axios"
import zod from "zod"
import toast, { Toaster } from "react-hot-toast"
import { AxiosError } from "axios"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import AddUserButton from "./addUser"

export interface User {
  id: number,
  name: string,
  email: string,
  role: "ADMIN" | "USER"
}

const updateUserSchema = zod.object({
    name: zod.string().min(3, "O nome deve conter no minímo 3 caracteres").optional(),
    email: zod.email("Email inválido.").optional(),
    password: zod.string().min(6, "A senha deve conter no minímo 6 caracteres").optional()
});

type updateForm = zod.infer<typeof updateUserSchema>

export default function TableUser() {
    const {register, handleSubmit, reset, formState: { errors, isSubmitting }} = useForm<updateForm>({ resolver: zodResolver(updateUserSchema) })
    const [users, setUsers] = useState<User[]>([])
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [openEdit, setOpenEdit] = useState(false)
    const [openAlert, setOpenAlert] = useState(false)
    
    useEffect(() => {
        async function fetchUsers() {
            try {
                const { data } = await api.get<User[]>("/users")
                setUsers(data)
            } catch (error) {
                console.log("Algo deu errado! " + error)
            }
        }
    
        fetchUsers()
        }, [users])

    async function fetchUser(id: number) {
        const { data } = await api.get<User>(`/user/${id}`)
        return data
    }

    async function openEditDialog(id: number) {
        const user = await fetchUser(id)
        setSelectedUser(user)

        reset({
            name: user.name,
            email: user.email,
            password: "c@r@ct&r"
        })

        setOpenEdit(true)
        console.log(user)
    } 
    
    async function openDeleteAlert(id: number) {
        const user = await fetchUser(id)
        setSelectedUser(user)
        setOpenAlert(true)
    }   

    async function onSubmit(data: updateForm) {
        try {
            if(data.password == "c@r@ct&r") {
                data.password = undefined
            }
            
            console.log(selectedUser?.id)

            await api.put(`/user/${selectedUser?.id}`, { name: data.name, email: data.email, password: data.password })
            
            setUsers((prev) =>
                prev.map((b) =>
                    b.id === selectedUser!.id
                    ? { ...b, ...data } // atualiza só o livro editado
                    : b
                )
            )
            
            toast.success("Usuário atualizado com sucesso!")
            
            setOpenEdit(false)

        } catch (err) {
            const error = err as AxiosError<{ message: string }>

            if (error.response) {
                toast.error(error.response.data.message)
            } else {
                toast.error("Algo deu errado.")
            }
        }
    }

    async function deleteUser() {
        try {
            await api.delete(`/user/${selectedUser?.id}`)
            setUsers(prev => prev.filter(b => b.id !== selectedUser!.id))
            toast.success("Usuário deletado com sucesso!")
            
            setOpenAlert(false)

        } catch (err) {
            const error = err as AxiosError<{ message: string }>

            if (error.response) {
                toast.error(error.response.data.message)
            } else {
                toast.error("Algo deu errado.")
            }
        }
    }

    return (
        <>
        <Toaster />
            <Dialog open={openEdit} onOpenChange={setOpenEdit} >
                <form> 
                <DialogContent className="top-0">
                        <DialogHeader>
                            <DialogTitle>Editar perfil</DialogTitle>
                            <DialogDescription>
                            Mude as informações do usuário nos campos abaixo:
                            </DialogDescription>
                        </DialogHeader>

                        <FieldGroup>
                            <Field>
                                <Label htmlFor="name">Nome Completo</Label>
                                <Input id="name" {...register("name")} />
                                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                            </Field>

                            <Field>
                                <Label htmlFor="email">E-mail</Label>
                                <Input id="email" {...register("email")}/>
                                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                            </Field>

                            <Field>
                                <Label htmlFor="password">Senha</Label>
                                <Input id="password" type="password" {...register("password")}/>
                                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                            </Field>
                        </FieldGroup>

                        <DialogFooter>
                            <DialogClose render={<Button variant="outline" onClick={() => setOpenEdit(false)}>Cancelar</Button>} />
                            <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
                                {isSubmitting ? "Salvando alterações..." : "Salvar alterações"}
                            </Button> 
                        </DialogFooter>
                    
                    </DialogContent>
                    </form>
            </Dialog>

            <AlertDialog open={openAlert} onOpenChange={setOpenAlert}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza que deseja continuar?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Deletar um usuário é uma ação irreversível.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={deleteUser} variant={"destructive"}>Continuar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Permissão</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                            Nenhum dado encontrado.
                            </TableCell>
                        </TableRow>
                        ) : (users.map((userMap) => {
                        return (
                            <TableRow key={userMap.id}>
                            <TableCell className="font-medium">{userMap.id}</TableCell>
                            <TableCell className="font-medium">{userMap.name}</TableCell>
                            <TableCell>{userMap.email}</TableCell>
                            <TableCell>{userMap.role}</TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8"><MoreHorizontalIcon /><span className="sr-only">Open menu</span></Button>} />
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => openEditDialog(userMap.id)}>Editar</DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem variant="destructive" onClick={() => openDeleteAlert(userMap.id)}>
                                    Deletar
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                        )   
                    }))}
                </TableBody>
            </Table>
    </>
  )
}