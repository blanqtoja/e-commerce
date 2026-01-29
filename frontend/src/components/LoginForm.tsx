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
import { loginFn } from "@/server/auth"


export default function LoginDialogForm() {
  
  const [loginFormState, setloginFormState] = React.useState({
    email: "",
    password: "",
  });
  
  const [open, setOpen] = React.useState(false);

  const router = useRouter();
  const queryClient = useQueryClient();
  const loginServerFn = useServerFn(loginFn);
  
  // mutacja zastepuje reczne stany
  const loginMutation = useMutation({
    mutationFn: loginServerFn,
    onSuccess: async (result) => {
      if (result?.error) {
        throw new Error(result.error);
      }

      // klient jest juz nieaktualny, przeladuj
      await queryClient.invalidateQueries({ queryKey: ['user'] });
      await router.invalidate();

      setTimeout(() => {
        setOpen(false);
        setloginFormState({ email: "", password: "" });
      }, 300);
    },
    onError: (error) => {
      console.error("Błąd logowania:", error);
    } 
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value} = e.target;
    setloginFormState(prev => ({ ...prev, [name]: value }));
    loginMutation.reset(); // reset bledu mutacji przy pisaniu
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // logowanie funkcja serwerowa, posrednio przez tanstack
    loginMutation.mutate({ data: loginFormState });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <Button size="lg" className="w-40 h-16 md:w-40 md:h-16" variant="outline">Log in</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <div className="mb-6 p-4 rounded-lg">
                <FormProgressTracker formData={loginFormState}/>
              </div>
              <DialogTitle>Log in</DialogTitle>
              <DialogDescription>
                Hi again, please log in
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="email-1">Email</Label>
                <Input 
                  id="email-1" 
                  name="email" 
                  placeholder="example@example.com" 
                  type='email' 
                  onChange={handleChange} 
                  value={loginFormState.email} 
                  disabled={loginMutation.isPending} 
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="password-1">Password</Label>
                <Input 
                  id="password-1" 
                  name="password" 
                  placeholder="********" 
                  type='password' 
                  onChange={handleChange} 
                  value={loginFormState.password} 
                  disabled={loginMutation.isPending} 
                />
              </div>

              {loginMutation.isError && (
                <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md" role="alert">
                  {loginMutation.error instanceof Error ? loginMutation.error.message : "Błąd logowania"}
                </div>
              )}
              
              {loginMutation.isSuccess && !loginMutation.error && (
                <div className="p-3 text-sm text-green-700 bg-green-100 rounded-md" role="alert">
                  Logowanie udane!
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
                    loginMutation.isPending ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? 'Logowanie...' : 'Log in'}
                </button>
            </DialogFooter>
          </form>
        </DialogContent>
    </Dialog>
  )
}