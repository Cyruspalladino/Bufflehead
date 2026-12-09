'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error || !data.user) {
      setError(error?.message ?? 'Login failed')
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    router.push(profile?.role === 'manager' ? '/manage' : '/home')
  }

  return (
    <main className="grid flex-1 grid-cols-1 content-start justify-items-center px-6 pt-6 pb-6">
      <section className="relative mx-auto w-full max-w-md rounded-2xl border border-[#b8d8ce] bg-[#eaf6f2] p-5 shadow-sm dark:border-[#315c51] dark:bg-[#142b26] sm:p-6">
        <Link
          href="/"
          className="absolute left-5 top-5 inline-flex items-center gap-1 text-xs font-medium text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        >
          <span aria-hidden="true">←</span>
          Go back
        </Link>
        <Link
          href="/"
          className="mb-4 flex items-center justify-center gap-2 font-semibold"
        >
          <Image
            src="/logo.png"
            alt=""
            width={40}
            height={40}
            className="size-10 object-contain"
          />
          <span>Bufflehead</span>
        </Link>
        <nav
          aria-label="Account"
          className="mb-5 grid grid-cols-2 rounded-lg bg-gray-100 p-1 dark:bg-gray-800"
        >
          <Link
            href="/login"
            scroll={true}
            aria-current="page"
            className="rounded-md bg-white px-3 py-2 text-center text-sm font-medium shadow-sm dark:bg-gray-700"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            scroll={true}
            className="rounded-md px-3 py-2 text-center text-sm font-medium text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            Sign up
          </Link>
        </nav>
        <div className="text-center">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-gray-500">
            Log in to your Bufflehead account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-medium">
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-gray-900 outline-none transition focus:border-[#35a894] focus:ring-4 focus:ring-[#35a894]/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-gray-900 outline-none transition focus:border-[#35a894] focus:ring-4 focus:ring-[#35a894]/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="app-button w-full rounded-lg px-4 py-2.5 font-medium disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
      </section>
    </main>
  )
}