"use client"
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
import { useAuth } from "@/hooks/useAuth"

export default function LoginDialogForm() {
  const { login } = useAuth();
  
  const [loginFormState, setloginFormState] = React.useState({
    email: "",
    password: "",
  });

  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<boolean>(false);
  const [open, setOpen] = React.useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value} = e.target;
    
    setloginFormState(prev => ({
      ...prev,
      [name]: value
    }));

    setError(null);
    setSuccess(false);
  };

  const handleSubmit = async(e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await login(loginFormState.email, loginFormState.password);
      
      setSuccess(true);
      
      // Zamknij dialog po udanym logowaniu
      setTimeout(() => {
        setOpen(false);
        setloginFormState({ email: "", password: "" });
      }, 500);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Nie można zalogować');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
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
                <Input id="email-1" name="email" placeholder="example@example.com" type='email' onChange={handleChange} value={loginFormState.email} disabled={isLoading} />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="password-1">Password</Label>
                <Input id="password-1" name="password" placeholder="********" type='password' onChange={handleChange} value={loginFormState.password} disabled={isLoading} />
              </div>

              {/* Komunikaty zwrotne */}
              {error && (
                <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md" role="alert">
                  {error}
                </div>
              )}
              
              {success && (
                <div className="p-3 text-sm text-green-700 bg-green-100 rounded-md" role="alert">
                  Logowanie udane!
                </div>
              )}

            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              {/* <Button type="submit">Log in</Button> */}
              <button
                  type="submit"
                  className={`w-full p-3 rounded-md text-white font-semibold transition ${
                    isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                  disabled={isLoading}
                >
                  {isLoading ? '...' : 'Log in'}
                </button>
            </DialogFooter>
          </form>
        </DialogContent>
    </Dialog>
  )
}