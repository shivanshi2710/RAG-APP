/**
 * Author: Devansh Khare
 * Date: 20-August-2024
 */
"use client"
import React from 'react'
import { SessionProvider } from 'next-auth/react'
const SessionWrapper = ({children}: {children: React.ReactNode}) => {
  return (
    <SessionProvider>
        {children}
    </SessionProvider>
  )
}

export default SessionWrapper