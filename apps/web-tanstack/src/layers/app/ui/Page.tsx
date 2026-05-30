'use client'

import { backButton } from '@tma.js/sdk-react'
import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'
import type { PropsWithChildren } from 'react'

export function Page({
  children,
  back = true,
}: PropsWithChildren<{
  /**
   * True if it is allowed to go back from this page.
   * @default true
   */
  back?: boolean
}>) {
  const router = useRouter()

  useEffect(() => {
    if (back) {
      backButton.show()
    } else {
      backButton.hide()
    }
  }, [back])

  useEffect(() => {
    return backButton.onClick(() => {
      router.history.back()
    })
  }, [router])

  return <>{children}</>
}
