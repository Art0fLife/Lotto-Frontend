import type { Metadata } from 'next';
import LoginPage from '@/components/auth/LoginPage';

export const metadata: Metadata = {
  title: 'Login | Lotto App',
  description: 'Sign in page based on Tailwind dashboard structure',
};

export default function LoginRoute() {
  return <LoginPage />;
}
