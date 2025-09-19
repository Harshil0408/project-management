import BackButton from '@/components/backbutton';
import CustomLoader from '@/components/Loader';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useChangePassword, useUpdateUserProfile, useUserProfileQuery } from '@/hooks/use-user';
import { useAuth } from '@/provider/auth-context';
import type { User } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod'

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New Password is required"),
  confirmPassword: z.string().min(8, "Confirm password is required"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Password do not match",
  path: ["confirmPassword"]
});

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  profilePicture: z.string().optional()
});

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;

const profile = () => {

  const { data: user, isPending } = useUserProfileQuery() as {
    data: User;
    isPending: boolean;
  };

  const { mutate: changePassword, isPending: isChangePasswordPending } = useChangePassword();
  const { mutate: updateProfile, isPending: isUpdateProfilePending } = useUpdateUserProfile();
  const [error, seterror] = useState<any | null>(null);

  const { logout } = useAuth();
  const navigate = useNavigate();

  const changePasswordForm = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  })

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      profilePicture: user?.profilePicture || "",
    },
    values: {
      name: user?.name || "",
      profilePicture: user?.profilePicture || "",
    }
  })

  const handleChangePassword = (values: ChangePasswordFormData) => {
    changePassword(values, {
      onSuccess: () => {
        toast.success("Password updated successfully! You will be logged out. Please login again")
        changePasswordForm.reset();
        setTimeout(() => {
          logout();
          navigate("/sign-in");
        }, 3000)
      },
      onError: (error: any) => {
        console.log(error);
        const errorMessage = error.response?.data?.message || "Something went wrong"
        seterror(errorMessage);
        toast.error(errorMessage);
      }
    })
  }

  const handleProfileSubmit = (values: ProfileFormData) => {
    updateProfile(
      {
        name: values.name,
        profilePicture: values.profilePicture || ''
      },
      {
        onSuccess: () => {
          toast.success("Profile updated successfully!");
        },
        onError: (error: any) => {
          console.log(error);
          const errorMessage = error.response?.data?.message || "Something went wrong"
          toast.error(errorMessage);
        }
      }
    )
  }

  if (isPending) {
    return <CustomLoader />
  }

  return (
    <div className='max-w-3xl mx-auto space-y-8'>
      <div className='px-4 md:px-0'>
        <BackButton />
        <h3 className='text-lg font-medium'>Profile Information</h3>
        <p className='text-sm text-muted-foreground'>
          Manage your account settings and preferences.
        </p>
      </div>
      <Separator />
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Update your personal details.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...profileForm}>
            <form
              className='grid gap-4'
              onSubmit={profileForm.handleSubmit(handleProfileSubmit)}
            >
              <div className='flex items-center space-x-4 mb-6'>
                <Avatar className='h-20 w-20 bg-gray-600'>
                  <AvatarImage src={profileForm.watch("profilePicture") || user?.profilePicture} alt={user.name} />
                  <AvatarFallback className='text-xs'>
                    {user.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <input
                    id='avatar-upload'
                    type='file'
                    accept='image/*'
                    // onChange={handleAvatarChange}
                    // disabled{uploading || isUpdateProfilePending}
                    style={{ display: "none" }}
                  />
                  <Button
                    type='button'
                    size={"sm"}
                    variant={"outline"}
                    onClick={() => document.getElementById('avatar-upload')?.click()}
                  >
                    Change Avatar
                  </Button>
                </div>
              </div>
              <FormField
                control={profileForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className='grid gap-2'>
                <Label htmlFor='email'>Email Address</Label>
                <Input
                  id='email'
                  type='email'
                  defaultValue={user?.email}
                  disabled
                />
                <p className='text-xs text-muted-foreground'>
                  Your email address cannot be changed
                </p>
              </div>
              <Button
                type='submit'
                className='w-fit cursor-pointer hover:bg-blue-700'
                disabled={isUpdateProfilePending || isPending}
              >
                {isUpdateProfilePending ? (
                  <>
                    <Loader className='w-4 h-4 animate-spin mr-2  ' />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
          <CardDescription>Update your password.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...changePasswordForm}>
            <form onSubmit={changePasswordForm.handleSubmit(handleChangePassword)}>

              <div className='grid gap-2'>
                <FormField
                  control={changePasswordForm.control}
                  name='currentPassword'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Password</FormLabel>
                      <FormControl>
                        <Input
                          id='current-password'
                          type='password'
                          placeholder='*********'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={changePasswordForm.control}
                  name='newPassword'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <Input
                          id='new-password'
                          type='password'
                          placeholder='*********'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={changePasswordForm.control}
                  name='confirmPassword'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <Input
                          id='confirm-password'
                          type='password'
                          placeholder='*********'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <Button
                type='submit'
                className='mt-2 w-fit  cursor-pointer hover:bg-blue-700'
                disabled={isPending || isChangePasswordPending}
              >
                {isPending || isChangePasswordPending ? (
                  <>
                    <Loader className='w-4 h-4 animate-spin mr-2 ' />
                    Updating...
                  </>
                ) : (
                  "Update"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}

export default profile
