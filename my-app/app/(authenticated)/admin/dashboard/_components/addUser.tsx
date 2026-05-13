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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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

const createUserSchema = z.object({
    name: z.string().min(3, "O nome deve conter no minímo 3 caracteres"),
    email: z.email("Email inválido."),
    password: z.string().min(6, "A senha deve conter no minímo 6 caracteres"),
    role: z.enum(['USER', 'ADMIN'], "Escolha uma permissão")
});

const items = [
  { label: "Usuário", value: "USER" },
  { label: "Admin", value: "ADMIN" }
]

type createUser = z.infer<typeof createUserSchema>

export default function AddUserButton() {
    const [openEdit, setOpenEdit] = useState(false)
    const {register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }} = useForm<createUser>({ resolver: zodResolver(createUserSchema), defaultValues: {role: "USER"}})

    async function onSubmit(data: createUser) {
        try {
            console.log(data)
            await api.post("/user", { name: data.name, email: data.email, password: data.password, role: data.role })
            toast.success("Usuário cadastrado com sucesso!")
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
                        <Label>Permissão</Label>
                        <Select items={items} value={watch("role")} onValueChange={(value) => setValue("role", value as "USER" | "ADMIN", {shouldValidate: true})}>
                            <SelectTrigger className="w-full max-w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                <SelectLabel>Permissões</SelectLabel>
                                {items.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                    </SelectItem>
                                ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                        {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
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
                        {isSubmitting ? "Criando usuário..." : "Criar usuário"}
                    </Button> 
                </DialogFooter>
            
            </DialogContent>
            </form>
    </Dialog>
    
    <div className="mb-5">
        <div className="flex gap-3">
            <Button variant="default" onClick={() => setOpenEdit(true)}>
                <CirclePlus data-icon="inline-start"/> Adicionar usuário
            </Button>
        </div>
    </div>
    </>
  )
}
