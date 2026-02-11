"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  Settings, 
  Terminal, 
  ChevronRight,
  LogOut,
  Zap
} from 'lucide-react';
import { cn } from '@/components/ui/index';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'New Job', href: '/jobs/new', icon: PlusCircle },
    { label: 'Job History', href: '/jobs', icon: History },
    { label: 'System Logs', href: '/logs', icon: Terminal },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-enterprise-500 rounded-lg flex items-center justify-center text-white">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <span className="font-bold text-white tracking-tight">SEO ENGINE</span>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-slate-800 hover:text-white",
                pathname === item.href ? "bg-enterprise-600 text-white" : "text-slate-400"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
              {pathname === item.href && <ChevronRight className="w-3 h-3 ml-auto opacity-50" />}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
            <button className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
                <LogOut className="w-4 h-4" />
                Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 border-b border-slate-200 bg-white flex items-center px-8 justify-between sticky top-0 z-10">
          <h1 className="font-semibold text-slate-700 uppercase tracking-widest text-xs">
            {navItems.find(i => i.href === pathname)?.label || 'Dashboard'}
          </h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-[10px] font-bold border border-green-100">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
              ENGINE ONLINE
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-200" />
          </div>
        </header>

        <div className="p-8">
            {children}
        </div>
      </main>
    </div>
  );
}
