'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { UserInfo } from '@/global/globalAuth';
import { handleLogout, handleMenuClick } from '@/components/sidebar/handler/sidebarHandler';
import MobileToggle from '@/components/sidebar/component/MobileToggle';
import SidebarBackdrop from '@/components/sidebar/component/SidebarBackdrop';
import SidebarHeader from '@/components/sidebar/component/SidebarHeader';
import SidebarMenu from '@/components/sidebar/component/SidebarMenu';
import SidebarFooter from '@/components/sidebar/component/SidebarFooter';

// ─── menus ตาม role ───────────────────────────────────────────
const USER_MENUS = [
  {
    name: 'เงินเดือน',
    icon: 'payments',
    children: [
      { name: 'สลิปเงินเดือน', path: '/financeView', icon: 'receipt_long' },
      { name: 'หนังสือรับรองภาษี', path: '/taxView', icon: 'request_quote' },
    ],
  },
  {
    name: 'ข้อมูลส่วนตัว',
    icon: 'manage_accounts',
    children: [
      { name: 'ที่อยู่และอีเมล', path: '/profile', icon: 'home_pin' },
    ],
  },
];

const ADMIN_MENUS = [
  ...USER_MENUS,
  {
    name: 'ผู้ดูแลระบบ',
    icon: 'admin_panel_settings',
    children: [
      { name: 'อนุมัติหนังสือรับรองภาษี', path: '/adminTax', icon: 'fact_check' },
    ],
  },
];

function getMenus(role?: string) {
  if (role === 'admin') return ADMIN_MENUS;
  if (role === 'user')  return USER_MENUS;
  return [];
}

interface SidebarProps {
  user: UserInfo | null;
  role?: string;
}

export default function Sidebar({ user, role }: SidebarProps) {
  const pathname = usePathname();
  const router   = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <MobileToggle isOpen={isOpen} onToggle={() => setIsOpen(true)} />
      <SidebarBackdrop isOpen={isOpen} onClose={() => setIsOpen(false)} />

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-white border-r border-green-100 flex flex-col h-screen
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <SidebarHeader user={user} onClose={() => setIsOpen(false)} />
        <SidebarMenu
          menus={getMenus(role)}
          currentPath={pathname}
          onMenuClick={(path) => handleMenuClick(path, router, () => setIsOpen(false))}
        />
        <SidebarFooter onLogout={() => handleLogout(router)} />
      </aside>
    </>
  );
}
