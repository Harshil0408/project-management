import { cn } from '@/lib/utils';
import { useAuth } from '@/provider/auth-context';
import type { Workspace } from '@/types'
import { ChevronsLeft, ChevronsRight, LogOut, Wrench } from 'lucide-react';
import React, { useState } from 'react'
import { Link } from 'react-router';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { navItems } from '@/utils/constants';
import SidebarNav from './sidebar-nav';

export const SidebarComponent = ({
    currentWorkSpace
}: {
    currentWorkSpace: Workspace | null;
}) => {

    const { user, logout } = useAuth();
    const [isCollapsed, setisCollapsed] = useState<boolean>(false);

    return (
        <div className={cn("flex flex-col border-r bg-sidebar transition-all duration-300", isCollapsed ? "w-16 md:w-[80px]" : "w-16 md:w-[240px]")}>
            <div className='flex h-14 items-center border-b px-4 mb-4'>
                <Link to={'/dashboard'} className='flex items-center'>
                    {
                        !isCollapsed && (
                            <div className='flex items-center gap-2'>
                                <Wrench className='size-6 text-blue-600' />
                                <span className='font-semibold text-lg hidden md:block'>
                                    Taskhub
                                </span>
                            </div>
                        )
                    }
                    {isCollapsed &&
                        <Wrench className='size-6 text-blue-600' />
                    }
                </Link>
                <Button
                    variant={"ghost"}
                    size={"icon"}
                    className='ml-auto hidden md:block hover:bg-sidebar cursor-pointer'
                    onClick={() => setisCollapsed(!isCollapsed)}
                >
                    {isCollapsed ? (
                        <ChevronsRight className='size-4 ml-2' />
                    ) : (
                        <ChevronsLeft className='size-4' />
                    )}
                </Button>
            </div>
            <ScrollArea className='flex-1 p-3 py-2'>
                <SidebarNav
                    items={navItems}
                    isCollapsed={isCollapsed}
                    className={cn(isCollapsed && "items-center space-y-2")}
                    currentWorkSpace={currentWorkSpace}
                />
            </ScrollArea>
            <div>
                <Button variant={"ghost"} size={isCollapsed ? "icon" : "default"} className='cursor-pointer ml-2 mb-2' onClick={logout}>
                    <LogOut className={cn("size-4", isCollapsed && "ml-4")} />
                    {!isCollapsed && <span className='hidden md:block'>Logout</span>}
                </Button>
            </div>
        </div>
    )
}
