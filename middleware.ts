export { default } from 'next-auth/middleware'

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/restaurants/:path*',
    '/tickets/:path*',
    '/faq/:path*',
    '/team/:path*',
    '/settings/:path*',
  ],
}
