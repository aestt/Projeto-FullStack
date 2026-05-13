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

export interface Category {
  id: number,
  name: string
}

const updateCategorySchema = zod.object({
    name: zod.string().min(3, "O nome deve conter no minímo 3 caracteres")
});

type updateCategory = zod.infer<typeof updateCategorySchema>

export default function TableCategory() {
    const {register, handleSubmit, reset, formState: { errors, isSubmitting }} = useForm<updateCategory>({ resolver: zodResolver(updateCategorySchema) })
    const [categories, setCategories] = useState<Category[]>([])
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
    const [openEdit, setOpenEdit] = useState(false)
    const [openAlert, setOpenAlert] = useState(false)
    
    useEffect(() => {
        async function fetchCategories() {
            try {
                const { data } = await api.get<Category[]>("/categories")
                setCategories(data)
            } catch (error) {
                console.log("Algo deu errado! " + error)
            }
        }
    
        fetchCategories()
        }, [categories])

    async function fetchCategory(id: number) {
        const { data } = await api.get<Category>(`/category/${id}`)
        return data
    }

    async function openEditDialog(id: number) {
        const category = await fetchCategory(id)
        setSelectedCategory(category)

        reset({
            name: category.name
        })

        setOpenEdit(true)
        console.log(category)
    } 
    
    async function openDeleteAlert(id: number) {
        const category = await fetchCategory(id)
        setSelectedCategory(category)
        setOpenAlert(true)
    }   

    async function onSubmit(data: updateCategory) {
        try {
            await api.put(`/category/${selectedCategory?.id}`, { name: data.name})
            toast.success("Categoria atualizada com sucesso!")
            setCategories((prev) =>
                prev.map((b) =>
                    b.id === selectedCategory!.id
                    ? { ...b, ...data } // atualiza só o livro editado
                    : b
                )
                )
            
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

    async function deleteCateogory() {
        try {
            await api.delete(`/category/${selectedCategory?.id}`)
            setCategories(prev => prev.filter(b => b.id !== selectedCategory!.id))
            toast.success("Categoria deletada com sucesso!")
            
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
                            <DialogTitle>Editar categoria</DialogTitle>
                            <DialogDescription>
                            Mude as informações da categoria no campo abaixo:
                            </DialogDescription>
                        </DialogHeader>

                        <FieldGroup>
                            <Field>
                                <Label htmlFor="name">Nome da Categoria</Label>
                                <Input id="name" {...register("name")} />
                                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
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
                        Deletar uma categoria é uma ação irreversível.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={deleteCateogory} variant={"destructive"}>Continuar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
                </AlertDialog>

            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {categories.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                            Nenhum dado encontrado.
                            </TableCell>
                        </TableRow>
                        ) : (categories.map((categoryMap) => {
                        return (
                            <TableRow key={categoryMap.id}>
                            <TableCell className="font-medium">{categoryMap.id}</TableCell>
                            <TableCell className="font-medium">{categoryMap.name}</TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8"><MoreHorizontalIcon /><span className="sr-only">Open menu</span></Button>} />
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => openEditDialog(categoryMap.id)}>Editar</DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem variant="destructive" onClick={() => openDeleteAlert(categoryMap.id)}>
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