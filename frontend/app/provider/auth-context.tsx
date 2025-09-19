import type { User } from '@/types';
import { createContext, useContext, useEffect, useState } from 'react'
import { queryClient } from './react-query-provider';
import { useLocation, useNavigate } from 'react-router';
import { publicRoutes } from '@/lib';
import { toast } from 'sonner';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (data: any) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setuser] = useState<User | null>(null);
    const [isAuthenticated, setisAuthenticated] = useState<boolean>(false);
    const [isLoading, setisLoading] = useState<boolean>(true);

    const navigate = useNavigate();
    const currentPath = useLocation().pathname;
    const isPublicRoutes = publicRoutes.includes(currentPath);

    useEffect(() => {
        const checkAuth = async () => {
            setisLoading(true);
            const userInfo = localStorage.getItem("user");
            if (userInfo) {
                setuser(JSON.parse(userInfo));
                setisAuthenticated(true);
            } else {
                setisAuthenticated(false);
                if (!isPublicRoutes) {
                    navigate('/sign-in')
                }
            }
            setisLoading(false);
        }
        checkAuth()
    }, []);

    const login = async (data: any) => {
        localStorage.setItem("token", data.token)
        localStorage.setItem("user", JSON.stringify(data.user));
        setuser(data.user);
        setisAuthenticated(true);
    }

    const logout = async () => {
        console.log("Loggedout")
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate('/sign-in')
        setuser(null);
        setisAuthenticated(false);
        toast.success("Logged out successfully!")
        queryClient.clear();
    }

    useEffect(() => {
        const handleLogout = () => {
            logout();
            navigate('/sign-in')
        }
        window.addEventListener("force-logout", handleLogout);
        return () => window.removeEventListener("force-logout", handleLogout)
    }, [])

    const values = {
        user,
        isAuthenticated,
        isLoading,
        login,
        logout
    }
    return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useauth must be used within an AuthProvider");
    }

    return context;
}   
