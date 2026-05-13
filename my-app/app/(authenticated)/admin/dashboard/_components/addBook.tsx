"use client"

import { CirclePlus } from "lucide-react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { Button } from "@/components/ui/button"
import toast, { Toaster } from "react-hot-toast"
import { useState } from "react"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import api from "@/lib/axios"
import { AxiosError } from "axios"

export interface Book {
  id: number,
  title: string,
  author: string,
  description: string,
  price: number,
  categoryId: number,
  copies: number
}

const createBookSchema = z.object({
    title: z.string().min(1, "O campo deve conter no mínimo 1 caracter"),
    author: z.string().min(1, "O campo deve conter no mínimo 1 caracter"),
    description: z.string().min(1, "O campo deve conter no mínimo 1 caracter"),
    price: z.number("O campo deve conter apenas números").positive("O número precisa ser positivo").min(1),
    categoryId: z.number("O campo deve conter apenas números").positive("O número precisa ser positivo").min(1),
    copies: z.number("O campo deve conter apenas números").positive("O número precisa ser positivo").min(1)
});


type createBook = z.infer<typeof createBookSchema>

export default function AddBookButton() {
    const [openEdit, setOpenEdit] = useState(false)
    const {register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }} = useForm<createBook>({ resolver: zodResolver(createBookSchema)})
    
    async function onSubmit(data: createBook) {
        try {
            await api.post("/book", { title: data.title, author: data.author, description: data.description, price: data.price, categoryId: data.categoryId, copies: data.copies })
            toast.success("Livro cadastrado com sucesso!")
            window.location.reload()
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
    
  return (
    <>
    <Toaster />
    <Dialog open={openEdit} onOpenChange={setOpenEdit} >
        <form> 
        <DialogContent className="top-0">
                <DialogHeader>
                    <DialogTitle>Cadastrar usuário</DialogTitle>
                    <DialogDescription>
                    Insira as informações nos campos abaixo:
                    </DialogDescription>
                </DialogHeader>

                <FieldGroup>
                    <Field>
                        <Label htmlFor="name">Título</Label>
                        <Input id="name" {...register("title")} />
                        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
                    </Field>

                    <Field>
                        <Label htmlFor="title">Autor</Label>
                        <Input id="title" {...register("author")}/>
                        {errors.author && <p className="text-xs text-destructive">{errors.author.message}</p>}
                    </Field>

                    <Field>
                        <Label htmlFor="description">Descrição</Label>
                        <Input id="description" type="description" {...register("description")}/>
                        {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
                    </Field>

                    <Field>
                        <Label htmlFor="price">Preço</Label>
                        <Input id="price" type="number" {...register("price", { valueAsNumber: true })}/>
                        {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
                    </Field>

                    <Field>
                        <Label htmlFor="categoryId">ID da Categoria</Label>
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
                        {isSubmitting ? "Criando livro..." : "Criar livro"}
                    </Button> 
                </DialogFooter>
            
            </DialogContent>
            </form>
    </Dialog>
    
    <div className="mb-5">
        <div className="flex gap-3">
            <Button variant="default" onClick={() => setOpenEdit(true)}>
                <CirclePlus data-icon="inline-start"/> Adicionar livro
            </Button>
        </div>
    </div>
    </>
  )
}
