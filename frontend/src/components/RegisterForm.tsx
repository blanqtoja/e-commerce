import * as React from "react"
import { FormProgressTracker } from "@/components/common/FormProgressTracker" 
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useRouter } from "@tanstack/react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import { registerFn } from "@/server/auth"

export default function RegisterDialogForm() {
  
  const [registerFormState, setregisterFormState] = React.useState({
    username: "",
    email: "",
    password: "",
  });

  const [open, setOpen] = React.useState(false);

  const router = useRouter()
  const queryClient = useQueryClient()
  const registerServerFn = useServerFn(registerFn)

  const registerMutation = useMutation({
    mutationFn: registerServerFn,
    onSuccess: async (result) => {
      if (result?.error) {
        throw new Error(result.error)
      }
      // automatycnzie zaloguje po rejestracji
      await queryClient.invalidateQueries({ queryKey: ['user'] })
      await router.invalidate()

      setTimeout(() => {
        setOpen(false)
        setregisterFormState({ username: "", email: "", password: "" })
        registerMutation.reset()
      }, 500)
    },
    onError: (error) => {
      console.error("Błąd rejestracji:", error)
    }
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value} = e.target;
    setregisterFormState(prev => ({ ...prev, [name]: value }));
    
    if (registerMutation.isError) registerMutation.reset();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    registerMutation.mutate({ data: registerFormState });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      
        <DialogTrigger asChild>
            <Button size="lg" className="w-40 h-16 md:w-40 md:h-16" variant="outline">Sign up</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <div className="mb-6 p-4 rounded-lg">
                <FormProgressTracker formData={registerFormState}/>
              </div>
              <DialogTitle>Sign up to shop</DialogTitle>
              <DialogDescription>
                We need some information about you
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="username-1">Username</Label>
                <Input 
                    id="username-1" 
                    name="username" 
                    required 
                    placeholder="yourUsername" 
                    type='text' 
                    onChange={handleChange} 
                    value={registerFormState.username} 
                    disabled={registerMutation.isPending}
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="email-1">Email</Label>
                <Input 
                    id="email-1" 
                    name="email" 
                    required 
                    placeholder="example@example.com" 
                    type='email' 
                    onChange={handleChange} 
                    value={registerFormState.email} 
                    disabled={registerMutation.isPending} 
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="password-1">Password</Label>
                <Input 
                    id="password-1" 
                    name="password" 
                    required 
                    placeholder="********" 
                    type='password' 
                    onChange={handleChange} 
                    value={registerFormState.password} 
                    disabled={registerMutation.isPending}
                />
              </div>

              {registerMutation.isError && (
                <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md" role="alert">
                  {registerMutation.error instanceof Error ? registerMutation.error.message : 'Rejestracja nie powiodła się'}
                </div>
              )}

              {registerMutation.isSuccess && !registerMutation.error && (
                <div className="p-3 text-sm text-green-700 bg-green-100 rounded-md" role="alert">
                  Rejestracja zakończona sukcesem!
                </div>
              )}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
                <button
                  type="submit"
                  className={`w-full p-3 rounded-md text-white font-semibold transition flex justify-center items-center ${
                    registerMutation.isPending ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? 'Rejestrowanie...' : 'Register'}
                </button>
              {/* <Button type="submit">Register</Button> */}
            </DialogFooter>
          </form>
        </DialogContent>
      
    </Dialog>

  )
}