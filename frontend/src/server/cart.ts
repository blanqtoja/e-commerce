import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { useAppSession } from '@/utils/session'
import { Order, CartItem} from '@/components/types'

export const getCartFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await useAppSession()
  const token = session.data.authToken

  const res = await fetch('http://localhost:3000/orders/user/not-approved', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })
  console.log('Cart orders status: ', res.status)
  if (!res.ok) return []
  if(res.status == 204) return [] // jesli user nie ma zamowienia not-approved, dostajemy kod 204
  console.log('Cart orders body: ', res.body)

  return (await res.json()) as Order[]
})

const approveOrderSchema = z.object({
  orderId: z.string(),
  email: z.string().email("Nieprawidłowy format email"),
  phone: z.string().min(9, "Numer telefonu jest za krótki"), // Prosta walidacja
})

export const approveOrderFn = createServerFn({ method: 'POST' })
  .inputValidator(approveOrderSchema)
  .handler(async ({ data }) => {
    const session = await useAppSession()
    
    // Wysyłamy status ORAZ nowe dane kontaktowe w jednym PATCH
    const res = await fetch(`http://localhost:3000/orders/id/${data.orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify({ 
        status: 'NEW',
        email: data.email,
        phone: data.phone,
        ack_date: new Date()
      })
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Nie udało się zatwierdzić zamówienia')
    }
    
    return { success: true }
  })

// dodawanie przedmiotu do koszyka

const addToCartSchema = z.object({
  productId: z.string(),
  amount: z.number().min(1).default(1)
})

//funkcja pozwalajaca na dodanie koszyka, jesli go nie ma
export const createCartFn = createServerFn({ method: 'POST' })
  .handler(async () => {
    const session = await useAppSession()

    const res = await fetch(`http://localhost:3000/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify({
        status: 'NOT_APPROVED',
        username: session.data.userId,
        email: session.data.email
      })
    })

    console.log('Response przy tworzeniu koszyka: ', res.body)
    if (!res.ok) throw new Error('Nie udało się utworzyć koszyka')
    
    return (await res.json()) as Order
  })


export const addToCartFn = createServerFn({ method: 'POST' })
  .inputValidator(addToCartSchema)
  .handler(async ({ data }) => {
    const session = await useAppSession()
    const token = session.data.authToken

    if (!token) {
      throw new Error("Musisz być zalogowany, aby dodać do koszyka")
    }
    console.log('Użytkownik istnieje, ma token: ', token)
    // pobieramy aktywny koszyk
    const activeOrders = await getCartFn() 
    console.log('Aktywne koszyki: ', activeOrders)

    let activeOrder = activeOrders[0]
    console.log('Aktywny koszyk: ', activeOrder)

    if (!activeOrder) {
      console.log('Brak koszyka')
      activeOrder = await createCartFn()
      console.log('koszyk utworzony: ', activeOrder)
    }

    // endpoint patch nadpisuje tablice produktow, wiec musimy ja recznie zaktualizowac
    const currentProducts = activeOrder.products
    const existingItemIndex = currentProducts.findIndex(item => item.product._id === data.productId)

    // produkt jest na liscie w koszuku, zwiekszamy ilosc
    if (existingItemIndex > -1) {
      currentProducts[existingItemIndex].amount += data.amount
    } else {
      // brak produktu na liscie
      currentProducts.push({
        _id: 'temp',
        amount: data.amount,
        product: { _id: data.productId, name: '', price: 0 } // tylko ID jest istotne dla zapisu
      })
    }

    // payload, endpoint oczekuje tablicy obiektów { product: ID, amount: N })
    const payloadProducts = currentProducts.map(p => ({
      product: p.product._id, // Wyciągamy samo ID produktu
      amount: p.amount
    }))

    // wyslanie na backend
    const res = await fetch(`http://localhost:3000/orders/id/${activeOrder._id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        products: payloadProducts // nadpisanie produktow
      })
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Nie udało się zaktualizować koszyka')
    }

    return { success: true }
  })


// zmiana ilosc produktu
export const updateCartItemQuantityFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    productId: z.string(),
    newAmount: z.number().min(1)
  }))
  .handler(async ({ data }) => {
    const session = await useAppSession()
    const token = session.data.authToken

    const activeOrders = await getCartFn()
    const activeOrder = activeOrders[0]

    if (!activeOrder) throw new Error("Nie znaleziono koszyka")

    const currentProducts = activeOrder.products
    const itemIndex = currentProducts.findIndex(p => p.product._id === data.productId)

    if (itemIndex > -1) {
      currentProducts[itemIndex].amount = data.newAmount
    }

    const payloadProducts = currentProducts.map(p => ({
      product: p.product._id,
      amount: p.amount
    }))

    const res = await fetch(`http://localhost:3000/orders/id/${activeOrder._id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ products: payloadProducts })
    })

    if (!res.ok) throw new Error('Błąd aktualizacji ilości')
    return { success: true }
  })

  // usuwanie z koszyka
export const removeCartItemFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    productId: z.string()
  }))
  .handler(async ({ data }) => {
    const session = await useAppSession()
    const token = session.data.authToken

    const activeOrders = await getCartFn()
    const activeOrder = activeOrders[0]

    if (!activeOrder) throw new Error("Nie znaleziono koszyka")

    const newProductsList = activeOrder.products.filter(p => p.product._id !== data.productId)

    const payloadProducts = newProductsList.map(p => ({
      product: p.product._id,
      amount: p.amount
    }))

    const res = await fetch(`http://localhost:3000/orders/id/${activeOrder._id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ products: payloadProducts })
    })

    if (!res.ok) throw new Error('Błąd usuwania produktu')
    return { success: true }
  })