"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import zod from "zod"
import { useRouter } from "next/navigation"
import type { JwtPayload } from "jsonwebtoken"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import api from "@/lib/axios"
import Cookies from "js-cookie"
import toast, { Toaster } from "react-hot-toast"
import Link from "next/link"

const loginSchema = zod.object({
  email: zod.email("O email não é válido"),
  password: zod.string().min(6, "A senha deve conter no minímo 6 caracteres")
})

function parseJwtPayload(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split(".")
    return JSON.parse(atob(payload)) as JwtPayload
  } catch {
    return null
  }
}

type LoginForm = zod.infer<typeof loginSchema>

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {

  const router = useRouter()
  const {register, handleSubmit, formState: { errors, isSubmitting }} = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })



  async function onSubmit(data: LoginForm) {
    try {
      const {
        data: { token },
      } = await api.post("/login", { email: data.email, password: data.password })
      Cookies.set("token", token, { expires: 1 / 3 }) // 8 horas
      toast.success("Login realizado com sucesso!")
      const payload = parseJwtPayload(token)
      router.push(payload?.role === "ADMIN" ? "/admin/dashboard" : "/customer/dashboard")
    } catch {
      
      toast.error("Email ou senha inválidos.")
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Toaster />
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Bem-vindo(a) de volta</CardTitle>
          <CardDescription>
            Faça login digitando suas informações abaixo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  {...register("email")}
                  required
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Senha</FieldLabel>
                  <a
                    href="#"
                    className="ml-auto text-sm underline-offset-4 hover:underline"
                  >
                    Esqueceu sua senha?
                  </a>
                </div>
                <Input id="password" type="password" {...register("password")} required />
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </Field>
              <Field>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Logando..." : "Login"}
                </Button> 
                <FieldDescription className="text-center">
                  Não tem uma conta? <Link href="/signup">Cadastre-se</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        Clicando em continuar, você concorda com os <a href="#">Termos de Serviço</a>{" "}
        e a <a href="#">Política de Privacidade</a>.
      </FieldDescription>
    </div>
  )
}
