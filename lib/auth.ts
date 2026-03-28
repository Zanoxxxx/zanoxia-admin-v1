import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createSupabaseServer } from './supabase-server'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const supabase = createSupabaseServer()

        // Authentification Supabase
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: credentials.email,
          password: credentials.password,
        })

        if (authError || !authData.user) return null

        // Vérification dans zanoxia_team
        const { data: teamMember, error: teamError } = await supabase
          .from('zanoxia_team')
          .select('*')
          .eq('user_id', authData.user.id)
          .eq('is_active', true)
          .single()

        if (teamError || !teamMember) return null

        return {
          id: teamMember.id,
          email: teamMember.email,
          name: teamMember.full_name,
          role: teamMember.role,
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role: string }).role
        token.teamId = user.id
      }
      return token
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { role: string; teamId: string }).role = token.role as string
        ;(session.user as { role: string; teamId: string }).teamId = token.teamId as string
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
}
