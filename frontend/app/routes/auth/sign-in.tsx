import { signInSchema } from "@/lib/schema"
import { useForm } from "react-hook-form"
import type z from "zod"
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { data, Link, useNavigate } from "react-router"
import { useLoginMutation } from "@/hooks/use-auth"
import { toast } from "sonner"
import { Loader } from "lucide-react"
import { useAuth } from "@/provider/auth-context"

type SignInFormData = z.infer<typeof signInSchema>

const SignIn = () => {

  const navigate = useNavigate()

  const form = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  })

  const { mutate, isPending } = useLoginMutation();
  const { login } = useAuth()

  const handleOnSubmit = (values: SignInFormData) => {
    mutate(values, {
      onSuccess: (data) => {
        login(data);
        console.log(data)
        toast.success("Login successfull!")
        navigate('/dashboard')
      },
      onError: (error: any) => {
        const errorMessage = error.response?.data?.message || "An error occured!";
        console.log(error);
        toast.error(errorMessage)
      }
    })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center mb-5">
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">Sign in to your account to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleOnSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="email@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              >

              </FormField>
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Password</FormLabel>
                      <Link to={"/forgot-password"} className="text-sm text-blue-600">
                        Forgot Password?
                      </Link>
                    </div>
                    <FormControl>
                      <Input type="password" placeholder="********" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              ></FormField>
              <Button type="submit" className="w-full hover:bg-blue-700 cursor-pointer">
                {isPending ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : 'Sign In'}
              </Button>
            </form>
          </Form>
          <CardFooter className="flex items-center justify-center mt-5">
            <p className="text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link className="text-blue-600" to={"/sign-up"}>Sign Up</Link>
            </p>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  )
}

export default SignIn
