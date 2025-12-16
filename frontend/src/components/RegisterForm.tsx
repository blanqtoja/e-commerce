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

export default function RegisterDialogForm() {
  // fields in form, without sumbit etc.
  const [registerFormState, setregisterFormState] = React.useState({
    username: "",
    email: "",
    password: "",
    // zipCode: 0, // Przykład pola liczbowego
    // termsAccepted: false, // Przykład pola boolean (checkbox)
    // UWAGA: Nie dodajemy tu pól, które mają być ignorowane (np. przycisk 'submit')
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    
    setregisterFormState(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <Dialog>
      <form>
        <DialogTrigger asChild>
            <Button size="lg" className="w-40 h-16 md:w-40 md:h-16" variant="outline">Log in</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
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
              <Input id="username-1" name="username" placeholder="yourUsername" type='text' onChange={handleChange} value={registerFormState.username}/>
            </div>
            <div className="grid gap-3">
              <Label htmlFor="email-1">Email</Label>
              <Input id="email-1" name="email" placeholder="example@example.com" type='email' onChange={handleChange} value={registerFormState.email} />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="password-1">Password</Label>
              <Input id="password-1" name="password" placeholder="********" type='password' onChange={handleChange} value={registerFormState.password} />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Register</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>

      // <form className="space-y-4">
      //   {/* Pamiętaj o ustawieniu atrybutu 'name' w każdym inputcie */}
      //   <input name="firstName" type="text" placeholder="Imię" onChange={handleChange} value={myFormState.firstName} className="border p-2 w-full" />
      //   <input name="lastName" type="text" placeholder="Nazwisko" onChange={handleChange} value={myFormState.lastName} className="border p-2 w-full" />
      //   <input name="email" type="email" placeholder="Email" onChange={handleChange} value={myFormState.email} className="border p-2 w-full" />
      //   <input name="city" type="text" placeholder="Miasto" onChange={handleChange} value={myFormState.city} className="border p-2 w-full" />
      //   <input name="zipCode" type="number" placeholder="Kod pocztowy (0 traktowane jako wypełnione)" onChange={handleChange} value={myFormState.zipCode} className="border p-2 w-full" />
        
      //   <label className="flex items-center space-x-2">
      //       <input 
      //           name="termsAccepted" 
      //           type="checkbox" 
      //           checked={myFormState.termsAccepted}
      //           onChange={handleChange}
      //       />
      //       <span>Akceptuję regulamin</span>
      //   </label>
        
      //   <button type="submit" className="bg-blue-500 text-white p-3 rounded-md w-full">Zapisz</button>
      // </form>
    // </div>
  )
}