export { default } from 'next-auth/middleware'

// Protect the dashboard. Unauthenticated users are redirected to /login.
export const config = {
  matcher: ['/dashboard/:path*'],
}
