import { Suspense } from 'react';
import Sidebar from '@/components/sidebar/mainSidebar';
import { cookies } from 'next/headers';
import { UserInfo } from '@/global/globalAuth';

async function SidebarWithUser() {
  const cookieStore = await cookies();
  const role = cookieStore.get('finance_role')?.value;
  const cid  = cookieStore.get('finance_cid')?.value;

  const user: UserInfo | null = role && cid
    ? { id: 0, cid, role: role as UserInfo['role'] }
    : null;

  return <Sidebar user={user} role={role} />;
}

export default function FinanceViewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-yellow-50">
      <Suspense fallback={null}>
        <SidebarWithUser />
      </Suspense>
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
