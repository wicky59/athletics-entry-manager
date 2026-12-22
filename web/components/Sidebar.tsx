
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
    { label: "ホーム", href: "/" },
    { label: "選手管理", href: "/athletes" },
    { label: "大会管理", href: "/competitions" },
    { label: "エントリー管理", href: "/entries" }
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="min-h-screen w-52 shrink-0 bg-slate-200 p-4">
            <h1 className="mb-10 text-xl font-bold text-slate-700">
                Athletics Entry Manager
            </h1>

            <nav className="flex flex-col gap-2">
                {menuItems.map(item => {
                    const isActive =
                        item.href === "/"
                            ? pathname === "/"
                            : pathname === item.href ||
                              pathname.startsWith(item.href + "/");

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`rounded-md px-4 py-3 ${
                                isActive
                                    ? "bg-slate-400 font-semibold text-slate-800"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-300"
                            }`}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
