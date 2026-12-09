'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'

export default function SignupPage() {
  const router = useRouter()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'member' | 'manager'>('member')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName, role } },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    router.push(role === 'manager' ? '/manage' : '/home')
  }

  return (
    <main className="grid flex-1 grid-cols-1 content-start justify-items-center px-6 pt-6 pb-6">
      <section className="relative mx-auto w-full max-w-md rounded-2xl border border-[#d7c6e8] bg-[#f5effa] p-5 shadow-sm dark:border-[#604775] dark:bg-[#251c2d] sm:p-6">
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
            className="rounded-md px-3 py-2 text-center text-sm font-medium text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            scroll={true}
            aria-current="page"
            className="rounded-md bg-[#eadcf5] px-3 py-2 text-center text-sm font-medium text-[#593b70] shadow-sm dark:bg-[#49365a] dark:text-[#eadcf5]"
          >
            Sign up
          </Link>
        </nav>
        <div className="text-center">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-gray-500">
            Get started with Bufflehead.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="display-name" className="block text-sm font-medium">
              Name
            </label>
            <input
              id="display-name"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-gray-900 outline-none transition focus:border-[#35a894] focus:ring-4 focus:ring-[#35a894]/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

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
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              aria-describedby="password-hint"
              className="w-full rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-gray-900 outline-none transition focus:border-[#35a894] focus:ring-4 focus:ring-[#35a894]/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
            <p id="password-hint" className="text-xs text-gray-500">
              Must be at least 6 characters.
            </p>
          </div>

          <fieldset>
            <legend className="mb-1 text-sm font-medium">I am a...</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['member', 'manager'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={role === r}
                  onClick={() => setRole(r)}
                  className={`app-button flex min-h-12 flex-col items-center justify-center rounded-lg px-3 py-2 text-sm transition ${
                    role === r
                      ? 'ring-2 ring-[#35a894] ring-offset-2 ring-offset-white shadow-md dark:ring-offset-gray-900'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <span>{r === 'member' ? 'Gym member' : 'Gym manager'}</span>
                </button>
              ))}
            </div>
          </fieldset>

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
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  )
}