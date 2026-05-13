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
import { z } from "zod"
import toast, { Toaster } from "react-hot-toast"
import { AxiosError } from "axios"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"


export interface Book {
  id: number,
  title: string,
  author: string,
  description: string,
  price: number,
  categoryId: number,
  copies: number
}

const updateBookSchema = z.object({
    title: z.string().min(1, "O campo deve conter no mínimo 1 caracter").optional(),
    author: z.string().min(1, "O campo deve conter no mínimo 1 caracter").optional(),
    description: z.string().min(1, "O campo deve conter no mínimo 1 caracter").optional(),
    price: z.number("O campo deve conter apenas números").positive("O número precisa ser positivo").min(1).optional(),
    categoryId: z.number("O campo deve conter apenas números").positive("O número precisa ser positivo").min(1).optional(),
    copies: z.number("O campo deve conter apenas números").positive("O número precisa ser positivo").min(1).optional()
});


type updateBook = z.infer<typeof updateBookSchema>

export default function TableBooks() {
    const {register, handleSubmit, reset, formState: { errors, isSubmitting }} = useForm<updateBook>({ resolver: zodResolver(updateBookSchema)})
    const [books, setBooks] = useState<Book[]>([])
    const [selectedBook, setSelectedBook] = useState<Book | null>(null)
    const [openEdit, setOpenEdit] = useState(false)
    const [openAlert, setOpenAlert] = useState(false)
    
    useEffect(() => {
        async function fetchBooks() {
            try {
                const { data } = await api.get<Book[]>("/books")
                setBooks(data)
            } catch (error) {
                console.log("Algo deu errado! " + error)
            }
        }
    
        fetchBooks()
        }, [books])
        

    async function fetchBook(id: number) {
        const { data } = await api.get<Book>(`/book/${id}`)
        return data
    }

    async function openEditDialog(id: number) {
        const book = await fetchBook(id)
        setSelectedBook(book)

        reset({
            title: book.title,
            author: book.author,
            description: book.description,
            price: book.price,
            categoryId: book.categoryId,
            copies: book.copies
        })

        setOpenEdit(true)
        console.log(book)
    } 
    
    async function openDeleteAlert(id: number) {
        const book = await fetchBook(id)
        setSelectedBook(book)
        setOpenAlert(true)
    }   

    async function onSubmit(data: updateBook) {
        console.log("oi")
        try {            
            console.log(selectedBook?.id)

            await api.put(`/book/${selectedBook?.id}`, { title: data.title, author: data.author, description: data.description, price: data.price, categoryId: data.categoryId, copies: data.copies })
            setBooks((prev) =>
                prev.map((b) =>
                    b.id === selectedBook!.id
                    ? { ...b, ...data } // atualiza só o livro editado
                    : b
                )
                )
            
            toast.success("Livro atualizado com sucesso!")
            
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

    async function deleteBook() {
        try {
            await api.delete(`/book/${selectedBook?.id}`)
            setBooks(prev => prev.filter(b => b.id !== selectedBook!.id))
            toast.success("Livro deletado com sucesso!")
            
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
                            Mude as informações do livro nos campos abaixo:
                            </DialogDescription>
                        </DialogHeader>

                        <FieldGroup>
                            <Field>
                                <Label htmlFor="title">Título</Label>
                                <Input id="title" {...register("title")} />
                                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
                            </Field>

                            <Field>
                                <Label htmlFor="author">Autor</Label>
                                <Input id="author" {...register("author")}/>
                                {errors.author && <p className="text-xs text-destructive">{errors.author.message}</p>}
                            </Field>

                            <Field>
                                <Label htmlFor="description">Descrição</Label>
                                <Input id="description" {...register("description")}/>
                                {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
                            </Field>

                            <Field>
                                <Label htmlFor="price">Preço</Label>
                                <Input id="price" type="number" {...register("price", { valueAsNumber: true })}/>
                                {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
                            </Field>

                            <Field>
                                <Label htmlFor="price">ID da Categoria</Label>
                                <Input id="categoryId" type="number" {...register("categoryId", { valueAsNumber: true })}/>
                                {errors.categoryId && <p className="text-xs text-destructive">{errors.categoryId.message}</p>}
                            </Field>

                            <Field>
                                <Label htmlFor="copies">Cópias</Label>
                                <Input id="copies" type="number" {...register("copies", { valueAsNumber: true })}/>
                                {errors.copies && <p className="text-xs text-destructive">{errors.copies.message}</p>}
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
                        Deletar um livro é uma ação irreversível.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={deleteBook} variant={"destructive"}>Continuar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
                </AlertDialog>

            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Autor</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Preço</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Cópias</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {books.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                            Nenhum dado encontrado.
                            </TableCell>
                        </TableRow>
                        ) : (books.map((bookMap) => {
                                return (
                                    <TableRow key={bookMap.id}>
                                    <TableCell className="font-medium">{bookMap.id}</TableCell>
                                    <TableCell className="font-medium">{bookMap.title}</TableCell>
                                    <TableCell>{bookMap.author}</TableCell>
                                    <TableCell>{bookMap.description}</TableCell>
                                    <TableCell>R$ {bookMap.price},00</TableCell>
                                    <TableCell>{bookMap.categoryId}</TableCell>
                                    <TableCell>{bookMap.copies} cópias</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8"><MoreHorizontalIcon /><span className="sr-only">Open menu</span></Button>} />
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => openEditDialog(bookMap.id)}>Editar</DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem variant="destructive" onClick={() => openDeleteAlert(bookMap.id)}>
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