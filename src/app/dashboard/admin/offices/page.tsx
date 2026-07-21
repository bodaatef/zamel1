import { redirect } from 'next/navigation';
export default function Page() { redirect('/dashboard/admin/users?role=OFFICE_OWNER'); }
