import { DefaultSession, DefaultJWT } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      role: string
      teamId: string
    } & DefaultSession['user']
  }

  interface User {
    role: string
    teamId?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    role: string
    teamId: string
  }
}
