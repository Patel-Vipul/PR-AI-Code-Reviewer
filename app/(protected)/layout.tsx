import { requireAuth } from '@/features/auth/actions'
import { UserMenuWithSession } from '@/features/auth/component/user-menu'
import React from 'react'

async function ProtectedLayout({children} : {children : React.ReactNode}) {
 
  await requireAuth()
  return (
    <div className='min-h-svh'>
        {children}
    </div>
  )
}

export default ProtectedLayout