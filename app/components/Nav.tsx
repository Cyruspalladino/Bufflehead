'use client'

import { useEffect, useState } from 'react'
import Image from "next/image";
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Nav() {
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
    await supabase.auth.signOut()
    router.push('/')
  }

  const homeHref = !loggedIn ? '/' : role === 'manager' ? '/manage' : '/home'

  return (
    <nav className="flex items-center justify-between border-b px-6 py-4">
      <Link
        href={homeHref}
        className="flex items-end gap-2 text-[clamp(1.25rem,2.5vw,2rem)] font-bold text-white"
      >
<Image
      src="/logo.jpg"
      alt=""
      width={64}
      height={64}
      className="size-16 shrink-0 object-contain"
    />        Bufflehead
      </Link>

      <div className="flex items-center gap-5 text-base">
        <Link href="/about" className="hover:underline">
          About
        </Link>

        {loaded && (
          <>
          {loggedIn && role === 'member' && (
            <Link href="/home" className="hover:underline">
              My gyms
            </Link>
          )}
          {loggedIn && role === 'manager' && (
            <Link href="/manage" className="hover:underline">
              Dashboard
            </Link>
          )}

          {loggedIn ? (
            <button onClick={logout} className="app-button rounded-lg px-3 py-1.5">
              Log out
            </button>
          ) : (
            <>
              <Link href="/login" className="hover:underline">
                Log in
              </Link>
              <Link
                href="/signup"
                className="app-button rounded-lg px-3 py-1.5"
              >
                Sign up
              </Link>
            </>
          )}
          </>
        )}
      </div>
    </nav>
  )
}