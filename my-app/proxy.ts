/*
  Proxy do Next.js
  --------------------
  Proxy é um código que roda ANTES de qualquer página ou rota ser carregada.
  Aqui usamos ele para proteger páginas: se o usuário não estiver logado (ou não
  tiver permissão), ele é redirecionado antes mesmo de ver o conteúdo.

  Guia oficial: https://nextjs.org/docs/app/api-reference/file-conventions/proxy
*/

import { NextRequest, NextResponse } from "next/server"

export interface JwtPayload {
  id: number
  role: "ADMIN" | "USER"
  iat: number
  exp: number
}

const ADMIN_PATHS = ["/admin"]
const USERS_PATHS = ["/user"]

function parseJwtPayload(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split(".")
    return JSON.parse(atob(payload)) as JwtPayload
  } catch {
    return null
  }
}
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isAdminPath = ADMIN_PATHS.some((p) => pathname.startsWith(p))
  const isCustomerPath = USERS_PATHS.some((p) => pathname.startsWith(p))

  if (!isAdminPath && !isCustomerPath) {
    return NextResponse.next()
  }

  const token = request.cookies.get("token")?.value

  if (!token) {
    return NextResponse.redirect(new URL("/", request.url))
  }
  const payload = parseJwtPayload(token)

  if (!payload) {
    const response = NextResponse.redirect(new URL("/", request.url))
    response.cookies.delete("token")
    return response
  }

  if (isAdminPath && payload.role === "USER") {
    return NextResponse.redirect(new URL("/unauthorized", request.url))
  }

  if (isCustomerPath && payload.role === "ADMIN") {
    return NextResponse.redirect(new URL("/unauthorized", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/user/:path*",
  ],
}