import { useEffect } from "react";
import { useAuth } from "@/provider/auth-context";
import type { Workspace } from "@/types";
import { Button } from "../ui/button";
import { Bell, PlusCircle } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
    Link,
    useLoaderData,
    useLocation,
    useNavigate,
    useSearchParams,
} from "react-router";
import WorkspaceAvatar from "../workspace/workspaceAvatar";

interface HeaderPops {
    onWorkSpaceSelected: (workspace: Workspace) => void;
    selectedWorkspace: Workspace | null;
    onCreateWorkSpace: () => void;
}

const Header = ({
    onWorkSpaceSelected,
    selectedWorkspace,
    onCreateWorkSpace,
}: HeaderPops) => {
    const [searchParams] = useSearchParams();
    const { user, logout } = useAuth();
    const { workspaces } = useLoaderData() as { workspaces: Workspace[] };

    console.log(workspaces)

    const navigate = useNavigate();
    const location = useLocation();

    const isOnWorkspacePage = location.pathname.includes("/workspace");

    useEffect(() => {
        const currentId = searchParams.get("workspaceId");
        let workspaceToUse: Workspace | null = null;

        if (currentId) {
            workspaceToUse = workspaces.find((ws) => ws._id === currentId) || null;
            if (workspaceToUse) {
                localStorage.setItem("lastWorkspaceId", workspaceToUse._id);
                onWorkSpaceSelected(workspaceToUse);
            }
        } else {
            const lastId = localStorage.getItem("lastWorkspaceId");
            workspaceToUse =
                (lastId && workspaces.find((ws) => ws._id === lastId)) ||
                selectedWorkspace ||
                (workspaces.length > 0 ? workspaces[0] : null);

            if (workspaceToUse) {
                navigate(`${location.pathname}?workspaceId=${workspaceToUse._id}`, {
                    replace: true,
                });
                localStorage.setItem("lastWorkspaceId", workspaceToUse._id);
                onWorkSpaceSelected(workspaceToUse);
            }
        }
    }, [location.pathname, searchParams, selectedWorkspace, navigate, workspaces]);

    const handleOnClick = (workspace: Workspace) => {
        onWorkSpaceSelected(workspace);
        localStorage.setItem("lastWorkspaceId", workspace._id);
        if (isOnWorkspacePage) {
            navigate(`/workspaces/${workspace._id}`);
        } else {
            navigate(`${location.pathname}?workspaceId=${workspace._id}`);
        }
    };

    return (
        <div className="bg-background sticky top-0 z-40 border-b">
            <div className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8 py-4">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant={"outline"} className="cursor-pointer">
                            {selectedWorkspace ? (
                                <>
                                    {selectedWorkspace.color && (
                                        <WorkspaceAvatar
                                            color={selectedWorkspace.color}
                                            name={selectedWorkspace.name}
                                        />
                                    )}
                                    <span className="font-medium">
                                        {selectedWorkspace.name}
                                    </span>
                                </>
                            ) : (
                                <span className="font-medium">Select Workspace</span>
                            )}
                        </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent>
                        <DropdownMenuLabel>Workspace</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            {workspaces.map((ws) => (
                                <DropdownMenuItem
                                    className="cursor-pointer"
                                    key={ws._id}
                                    onClick={() => handleOnClick(ws)}
                                >
                                    {ws.color && (
                                        <WorkspaceAvatar color={ws.color} name={ws.name} />
                                    )}
                                    <span className="ml-2">{ws.name}</span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                onClick={onCreateWorkSpace}
                                className="cursor-pointer"
                            >
                                <PlusCircle className="w-4 h-4 mr-2" />
                                Create Workspace
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>

                <div className="flex items-center gap-2">
                    <Button variant={"ghost"} size={"icon"}>
                        <Bell />
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger>
                            <button className="cursor-pointer">
                                <Avatar className="w-8 h-8">
                                    <AvatarImage src={user?.profilePicture} />
                                    <AvatarFallback className="bg-black text-white">
                                        {user?.name?.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                <Link to={"/user/profile"}>Profile</Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={logout} className="cursor-pointer">
                                Logout
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
};

export default Header;
