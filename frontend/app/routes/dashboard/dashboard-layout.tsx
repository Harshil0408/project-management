import Header from '@/components/layout/header';
import { useAuth } from '@/provider/auth-context'
import type { Workspace } from '@/types';
import { useState } from 'react'
import { Navigate, Outlet } from 'react-router';
import { SidebarComponent } from '../../components/workspace/sidebarComponent';
import CreateWorkspace from '@/components/workspace/create-workspace';
import { fetchData } from '@/lib/fetch-utils';
import CustomLoader from '@/components/Loader';

export const clientLoader = async () => {
  try {
    const [workspaces] = await Promise.all([
      fetchData('/workspaces')
    ]);
    return { workspaces };
  } catch (error) {
    console.log(error);
  }
}

const DashboardLayout = () => {

  const { isAuthenticated, isLoading } = useAuth();
  const [isCreatingWorkSpace, setisCreatingWorkSpace] = useState<boolean>(false)
  const [currentWorkSpace, setcurrentWorkSpace] = useState<Workspace | null>(null)

  if (isLoading) {
    return <CustomLoader />
  }

  if (!isAuthenticated) {
    return <Navigate to={'/sign-in'} />
  }

  const handleWorkSpaceCreated = (workspace: Workspace) => {
    setcurrentWorkSpace(workspace);
  }


  return (
    <div className='flex h-screen w-full'>
      <SidebarComponent currentWorkSpace={currentWorkSpace} />
      <div className='flex flex-1 flex-col h-full'>
        <Header
          onWorkSpaceSelected={handleWorkSpaceCreated}
          selectedWorkspace={currentWorkSpace}
          onCreateWorkSpace={() => setisCreatingWorkSpace(true)}
        />
        <main className='flex-1 overflow-y-auto h-full w-full'>
          <div className='mx-auto container px-2 sm:px-6 lg:px-8 py-0 md:py-8 w-full h-full'>
            <Outlet />
          </div>
        </main>
      </div>
      <CreateWorkspace
        isCreatingWorkSpace={isCreatingWorkSpace}
        setisCreatingWorkSpace={setisCreatingWorkSpace}
      />
    </div>
  )
}

export default DashboardLayout
