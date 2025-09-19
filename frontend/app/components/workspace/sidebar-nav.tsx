import { cn } from "@/lib/utils";
import type { Workspace } from "@/types";
import { Icon, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "../ui/button";

interface Items {
    title: string;
    href: string;
    icon: LucideIcon
}

interface SidebarNavProps extends React.HtmlHTMLAttributes<HTMLElement> {
    items: Items[];
    isCollapsed: boolean;
    className?: string;
    currentWorkSpace: Workspace | null;
}

const SidebarNav = ({ items, isCollapsed, className, currentWorkSpace, ...props }: SidebarNavProps) => {

    const navigate = useNavigate()

    return (
        <nav className={cn("flex flex-col gap-y-2", className)} {...props}>
            {items.map((el) => {
                const Icon = el.icon;
                const isActive = location.pathname.startsWith(el.href);

                const handleClick = () => {
                    if (el.href === '/workspaces') {
                        navigate(el.href)
                    } else if (currentWorkSpace && currentWorkSpace._id) {
                        navigate(`${el.href}?workspaceId=${currentWorkSpace._id}`)
                    } else {
                        navigate(el.href)
                    }
                }

                return (
                    <Button
                        key={el.href}
                        variant={isActive ? "outline" : "ghost"}
                        className={cn("justify-start cursor-pointer", isActive && "bg-blue-800/20 text-blue-600 font-medium")}
                        onClick={handleClick}
                    >
                        <Icon className="mr-2 size-4" />
                        {isCollapsed ? (
                            <span className="sr-only">{el.title}</span>
                        ) : (
                            el.title
                        )}
                    </Button>
                );
            })}
        </nav>
    )
}

export default SidebarNav
