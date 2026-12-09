'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function BackToHome() {
  const [destination, setDestination] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function resolveDestination() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser()

        if (userError) {
          throw userError
        }

        if (!user) {
          if (active) setDestination('/')
          return
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profileError) {
          throw profileError
        }

        if (active) {
          setDestination(profile.role === 'manager' ? '/manage' : '/home')
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'Unable to determine where to return.',
          )
        }
      }
    }

    void resolveDestination()

    return () => {
      active = false
    }
  }, [])

  if (error) {
    return (
      <p role="alert" className="mt-7 text-sm text-red-600">
        {error}
      </p>
    )
  }

  if (!destination) {
    return (
      <span
        aria-live="polite"
        className="app-button mt-7 inline-flex rounded-xl px-5 py-3 text-sm font-medium opacity-60"
      >
        Loading...
      </span>
    )
  }

  return (
    <Link
      href={destination}
      className="app-button mt-7 inline-flex rounded-xl px-5 py-3 text-sm font-medium"
    >
      Back to home
    </Link>
  )
}
