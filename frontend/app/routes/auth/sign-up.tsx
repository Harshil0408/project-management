import { signUpSchema } from "@/lib/schema"
import { useForm } from "react-hook-form"
import type z from "zod"
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Link, useNavigate } from "react-router"
import { useSignUpMutation } from "@/hooks/use-auth"
import { toast } from "sonner"
import { Loader } from "lucide-react"

export type SignUpFormSchema = z.infer<typeof signUpSchema>

const SignUp = () => {

    const { mutate, isPending } = useSignUpMutation()
    const navigate = useNavigate()

    const form = useForm<SignUpFormSchema>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            email: "",
            password: "",
            name: "",
            confirmPassword: ""
        }
    })

    const handleOnSubmit = (values: SignUpFormSchema) => {
        mutate(values, {
            onSuccess: () => {
                toast.success("Email verification required", {
                    description: "Please check your email for a verification link. If you don't see it, please check your spam folder."
                });
                form.reset()
                navigate('/sign-in')
            },
            onError(error: any) {
                const errorMessage = error.response?.data?.message || "An error occured!";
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
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input type="text" placeholder="John Doe" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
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
                            />
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl>
                                            <Input type="password" placeholder="********" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Confirm Password</FormLabel>
                                        <FormControl>
                                            <Input type="password" placeholder="********" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full">
                                {
                                    isPending ? <>
                                        <Loader className="w-4 h-4 animate-spin" />
                                    </>
                                        : 'Sign Up'
                                }
                            </Button>
                        </form>
                    </Form>
                    <CardFooter className="flex items-center justify-center mt-5">
                        <p className="text-sm text-muted-foreground">
                            Already have an account? <Link className="text-blue-600" to={"/sign-in"}>Sign In</Link>
                        </p>
                    </CardFooter>
                </CardContent>
            </Card>
        </div>
    )
}

export default SignUp
