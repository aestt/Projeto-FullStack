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
import z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import api from "@/lib/axios"
import { AxiosError } from "axios"

export interface User {
  id: number,
  name: string,
  email: string,
  role: "ADMIN" | "USER"
}

const createCategorySchema = z.object({
    name: z.string().min(3, "O nome deve conter no minímo 3 caracteres"),
});

type createCategory = z.infer<typeof createCategorySchema>

export default function AddCategoryButton() {
    const [openEdit, setOpenEdit] = useState(false)
    const {register, handleSubmit, formState: { errors, isSubmitting }} = useForm<createCategory>({ resolver: zodResolver(createCategorySchema)})

    async function onSubmit(data: createCategory) {
        try {
            console.log(data)
            await api.post("/category", { name: data.name})
            toast.success("Categoria cadastrada com sucesso!")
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
                    <DialogTitle>Criar categoria</DialogTitle>
                    <DialogDescription>
                    Insira o nome da categoria no campo abaixo:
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
                        {isSubmitting ? "Criando categoria..." : "Criar categoria"}
                    </Button> 
                </DialogFooter>
            
            </DialogContent>
            </form>
    </Dialog>
    
    <div className="mb-5">
        <div className="flex gap-3">
            <Button variant="default" onClick={() => setOpenEdit(true)}>
                <CirclePlus data-icon="inline-start"/> Adicionar categoria
            </Button>
        </div>
    </div>
    </>
  )
}
