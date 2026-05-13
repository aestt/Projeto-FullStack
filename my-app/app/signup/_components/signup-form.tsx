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
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import api from "@/lib/axios"
import toast, { Toaster } from "react-hot-toast"
import Link from "next/link"
import { AxiosError } from "axios"
import { useRouter } from "next/navigation"

const loginSchema = zod.object({
  fullName: zod.string().min(2, "O nome deve conter no minímo 2 caracteres"),
  email: zod.email("O e-mail não é válido"),
  password: zod.string().min(6, "A senha deve conter no minímo 6 caracteres"),
  passwordConfirm: zod.string().min(6, "A senha deve conter no minímo 6 caracteres")}).refine((data) => data.password === data.passwordConfirm, {
  message: "As senhas não coincidem",
  path: ["passwordConfirm"],
})

type LoginForm = zod.infer<typeof loginSchema>

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const {register, handleSubmit, formState: { errors, isSubmitting }} = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const router = useRouter()

  async function onSubmit(data: LoginForm) {
    try {
      await api.post("/user", { name: data.fullName, email: data.email, password: data.password })
      toast.success("Usuário cadastrado com sucesso!")
      setTimeout(() => {
        const loadingToast = toast.loading("Estamos redirecionando você...")

        setTimeout(() => {
          toast.dismiss(loadingToast)
          router.push("/")
        }, 3000)
      }, 1000)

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
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Toaster />
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Criar conta</CardTitle>
          <CardDescription>
            Insira seus dados para criar uma conta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Nome Completo</FieldLabel>
                <Input id="name" type="text" placeholder="John Doe" {...register("fullName")} required />
              </Field>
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
                <Field className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="password">Senha</FieldLabel>
                    <Input id="password" type="password" {...register("password")} required />
                    {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="confirm-password">
                      Confirmar Senha
                    </FieldLabel>
                    <Input id="confirm-password" type="password" {...register("passwordConfirm")} required />
                    {errors.passwordConfirm && <p className="text-xs text-destructive">{errors.passwordConfirm.message}</p>}
                  </Field>
                </Field>
              </Field>
              <Field>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Criando Conta..." : "Criar Conta"}
                </Button> 
                <FieldDescription className="text-center">
                  Já tem uma conta? <Link href={"/"}>Logar</Link>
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
