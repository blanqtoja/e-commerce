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
import { Loader2, LogIn } from "lucide-react"

export default function LoginDialogForm() {
  
  const [loginFormState, setloginFormState] = React.useState({
    email: "",
    password: "",
  });
  
  const [open, setOpen] = React.useState(false);

  const router = useRouter();
  const queryClient = useQueryClient();
  const loginServerFn = useServerFn(loginFn);
  
  const loginMutation = useMutation({
    mutationFn: loginServerFn,
    onSuccess: async (result) => {
      if (result?.error) {
        throw new Error(result.error);
      }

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
    loginMutation.reset(); 
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    loginMutation.mutate({ data: loginFormState });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-slate-800">
                <LogIn className="w-4 h-4 mr-2" />
                Log in
            </Button>
        </DialogTrigger>
        
        <DialogContent className="sm:max-w-[425px] bg-slate-900 border-slate-800 text-slate-100 shadow-2xl shadow-black/50">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <div className="mb-4 bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                <FormProgressTracker formData={loginFormState}/>
              </div>
              <DialogTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
                Welcome back
              </DialogTitle>
              <DialogDescription className="text-slate-400">
                Please enter your credentials to access your account.
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-5 py-4">
              <div className="grid gap-2">
                <Label htmlFor="email-1" className="text-slate-300">Email</Label>
                <Input 
                  id="email-1" 
                  name="email" 
                  placeholder="name@example.com" 
                  type='email' 
                  onChange={handleChange} 
                  value={loginFormState.email} 
                  disabled={loginMutation.isPending} 
                  className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-emerald-500 focus-visible:border-emerald-500"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password-1" className="text-slate-300">Password</Label>
                <Input 
                  id="password-1" 
                  name="password" 
                  placeholder="••••••••" 
                  type='password' 
                  onChange={handleChange} 
                  value={loginFormState.password} 
                  disabled={loginMutation.isPending} 
                  className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-emerald-500 focus-visible:border-emerald-500"
                />
              </div>

              {loginMutation.isError && (
                <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-md flex items-center gap-2" role="alert">
                  {loginMutation.error instanceof Error ? loginMutation.error.message : "Błąd logowania"}
                </div>
              )}
              
              {/* Sukces */}
              {loginMutation.isSuccess && !loginMutation.error && (
                <div className="p-3 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-md flex items-center gap-2" role="alert">
                  Logowanie udane!
                </div>
              )}

            </div>
            
            <DialogFooter className="gap-2 sm:gap-0">
              <DialogClose asChild>
                <Button type="button" variant="ghost" className="hover:bg-slate-800 text-slate-400 hover:text-white">Cancel</Button>
              </DialogClose>
              
              <Button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all shadow-lg shadow-emerald-500/20 w-full sm:w-auto"
                >
                  {loginMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    'Log in'
                  )}
                </Button>
            </DialogFooter>
          </form>
        </DialogContent>
    </Dialog>
  )
}