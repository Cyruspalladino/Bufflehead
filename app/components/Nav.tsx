'use client'

import { useEffect, useState } from 'react'
import Image from "next/image";
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Nav() {
  const pathname = usePathname()
  const router = useRouter()
  const [loaded, setLoaded] = useState(false)
  const [loggedIn, setLoggedIn] = useState(false)
  const [role, setRole] = useState<'member' | 'manager' | null>(null)

  useEffect(() => {
    async function refresh(userId: string | undefined) {
      if (!userId) {
        setLoggedIn(false)
        setRole(null)
        setLoaded(true)
        return
      }
      setLoggedIn(true)
      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()
      setRole(data?.role === 'manager' ? 'manager' : 'member')
      setLoaded(true)
    }

    supabase.auth.getUser().then(({ data }) => refresh(data.user?.id))

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // setTimeout avoids a known deadlock from calling Supabase inside this callback
      setTimeout(() => refresh(session?.user.id), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  async function logout() {
    if (!window.confirm('Are you sure you want to log out?')) return

    await supabase.auth.signOut()
    router.push('/')
  }

  const homeHref = !loggedIn ? '/' : role === 'manager' ? '/manage' : '/home'

  if (pathname === '/login' || pathname === '/signup') return null

  return (
    <nav
      aria-label="Main navigation"
      className="relative z-30 border-b border-white/10 bg-neutral-950 px-4 py-4 shadow-sm sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <Link
          href={homeHref}
          className="flex items-end gap-2 whitespace-nowrap text-[clamp(1.1rem,2.5vw,2rem)] font-bold text-white"
        >
          <Image
            src="/logo.png"
            alt=""
            width={64}
            height={64}
            className="size-12 shrink-0 object-contain sm:size-16"
          />
          Bufflehead
        </Link>

        <div className="flex items-center gap-4 text-sm text-white sm:gap-8 sm:text-base">
          {loaded && (
            <>
              {loggedIn && role === 'member' && (
                <Link
                  href="/home"
                  className="text-white/75 transition-colors hover:text-white hover:underline"
                >
                  My gyms
                </Link>
              )}
              {loggedIn && role === 'manager' && (
                <Link
                  href="/manage"
                  className="text-white/75 transition-colors hover:text-white hover:underline"
                >
                  Dashboard
                </Link>
              )}

              {loggedIn ? (
                <button
                  onClick={logout}
                  className="app-button rounded-lg px-3 py-1.5 hover:underline"
                >
                  Log out
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-white/75 transition-colors hover:text-white hover:underline"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className="app-button rounded-lg px-3 py-1.5 hover:underline"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  )
}