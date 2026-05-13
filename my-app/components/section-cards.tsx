"use client"

import { useEffect, useState } from "react"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import api from "@/lib/axios"

export function SectionCards() {
  const [counts, setCounts] = useState({
    users: 0,
    loans: 0,
    books: 0,
    categories: 0
  })

  useEffect(() => {
    async function loadData() {
      // Adicionamos um .catch direto na chamada de cada api.get
      // Se a rota não existir (404), ele assume que o resultado é um array vazio []
      const [usersRes, loansRes, booksRes, categoriesRes] = await Promise.all([
        api.get("/users").catch(() => ({ data: [] })),
        api.get("/loans").catch(() => ({ data: [] })),
        api.get("/books").catch(() => ({ data: [] })),
        api.get("/categories").catch(() => ({ data: [] })),
      ])

      setCounts({
        users: usersRes.data?.length ?? 0,
        loans: loansRes.data?.length ?? 0,
        books: booksRes.data?.length ?? 0,
        categories: categoriesRes.data?.length ?? 0,
      })
    }

    loadData()
  }, [])

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Usuários</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {counts.users}
          </CardTitle>
        </CardHeader>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Empréstimos</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {counts.loans}
          </CardTitle>
        </CardHeader>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Livros</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {counts.books}
          </CardTitle>
        </CardHeader>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Categorias</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {counts.categories}
          </CardTitle>
        </CardHeader>
      </Card>
      
    </div>
  )
}