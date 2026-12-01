import { redirect } from 'next/navigation';

// /admin redirects to the Payload CMS Studio
export default function AdminRedirectPage() {
  redirect('/cms-studio');
}
