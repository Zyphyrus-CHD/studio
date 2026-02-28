"use client"

import React, { useState, useMemo } from 'react'
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Banknote, Receipt, CheckCircle2 } from 'lucide-react'
import { usePOSStore } from '@/lib/store'
import { Product, PaymentMethod, Sale } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { useToast } from '@/hooks/use-toast'

export default function CheckoutPage() {
  const { products, cart, addToCart, removeFromCart, updateCartQuantity, completeSale } = usePOSStore()
  const [search, setSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card')
  const [showReceipt, setShowReceipt] = useState(false)
  const [lastSale, setLastSale] = useState<Sale | null>(null)
  const { toast } = useToast()

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.sku.toLowerCase().includes(search.toLowerCase())
    )
  }, [products, search])

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0), [cart])
  const tax = subtotal * 0.1
  const total = subtotal + tax

  const handleCompleteSale = () => {
    const sale = completeSale(paymentMethod)
    if (sale) {
      setLastSale(sale)
      setShowReceipt(true)
      toast({
        title: "Sale Completed",
        description: `Total: $${sale.total.toFixed(2)}`,
      })
    }
  }

  return (
    <div className="flex flex-1 overflow-hidden h-full">
      {/* Left Column: Product Selection */}
      <div className="flex-1 flex flex-col p-6 space-y-6 overflow-hidden">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search products by name or SKU..." 
              className="pl-10 h-12 text-lg" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {['All', 'Electronics', 'Apparel', 'Home & Living'].map(cat => (
              <Button key={cat} variant="outline" size="sm" className="rounded-full">
                {cat}
              </Button>
            ))}
          </div>
        </div>

        <ScrollArea className="flex-1 pr-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map(product => {
              const inCart = cart.find(item => item.id === product.id)
              const isLowStock = product.stock < 5 && product.stock > 0
              const isOutOfStock = product.stock <= 0

              return (
                <Card 
                  key={product.id} 
                  className={`cursor-pointer transition-all hover:ring-2 hover:ring-primary/50 relative ${inCart ? 'ring-2 ring-primary' : ''} ${isOutOfStock ? 'opacity-50 grayscale pointer-events-none' : ''}`}
                  onClick={() => addToCart(product)}
                >
                  <CardContent className="p-4 flex flex-col h-full justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-semibold text-lg line-clamp-1">{product.name}</h3>
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-none">
                          ${product.price.toFixed(2)}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{product.sku}</p>
                    </div>

                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex flex-col">
                        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">In Stock</span>
                        <span className={`text-sm font-bold ${isLowStock ? 'text-warning' : 'text-foreground'}`}>
                          {product.stock} units
                        </span>
                      </div>
                      {inCart && (
                        <div className="bg-primary text-white h-8 w-8 rounded-full flex items-center justify-center font-bold">
                          {inCart.quantity}
                        </div>
                      )}
                    </div>
                  </CardContent>
                  {isLowStock && <div className="absolute top-2 right-2 low-stock-pulse w-2 h-2 rounded-full bg-warning" />}
                  {isOutOfStock && (
                    <div className="absolute inset-0 bg-background/60 flex items-center justify-center rounded-lg">
                      <Badge variant="destructive">OUT OF STOCK</Badge>
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Right Column: Cart & Summary */}
      <div className="w-[400px] border-l bg-card flex flex-col p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Cart
          </h2>
          <Badge variant="outline">{cart.length} items</Badge>
        </div>

        <ScrollArea className="flex-1">
          <div className="space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground flex flex-col items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <ShoppingCart className="h-6 w-6 opacity-20" />
                </div>
                <p>Cart is empty</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="group relative bg-secondary/30 p-3 rounded-lg flex gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">${item.price.toFixed(2)} each</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-6 w-6" 
                        onClick={(e) => { e.stopPropagation(); updateCartQuantity(item.id, -1) }}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-6 w-6" 
                        onClick={(e) => { e.stopPropagation(); updateCartQuantity(item.id, 1) }}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-right flex flex-col justify-between">
                    <p className="font-bold text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => { e.stopPropagation(); removeFromCart(item.id) }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="space-y-4 pt-4 border-t border-border">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Tax (10%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between text-xl font-bold text-primary">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant={paymentMethod === 'Card' ? 'default' : 'outline'} 
              className="h-14 flex flex-col gap-1"
              onClick={() => setPaymentMethod('Card')}
            >
              <CreditCard className="h-5 w-5" />
              <span className="text-[10px] uppercase font-bold tracking-widest">Card</span>
            </Button>
            <Button 
              variant={paymentMethod === 'Cash' ? 'default' : 'outline'} 
              className="h-14 flex flex-col gap-1"
              onClick={() => setPaymentMethod('Cash')}
            >
              <Banknote className="h-5 w-5" />
              <span className="text-[10px] uppercase font-bold tracking-widest">Cash</span>
            </Button>
          </div>

          <Button 
            className="w-full h-16 text-lg font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20" 
            disabled={cart.length === 0}
            onClick={handleCompleteSale}
          >
            Complete Sale
          </Button>
        </div>
      </div>

      {/* Receipt Modal */}
      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="max-w-[350px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-success">
              <CheckCircle2 className="h-5 w-5" />
              Sale Successful
            </DialogTitle>
          </DialogHeader>
          {lastSale && (
            <div className="flex flex-col items-center py-6 space-y-4">
              <div className="w-full bg-secondary/20 p-6 rounded-lg font-mono text-sm space-y-4">
                <div className="text-center border-b border-border pb-4">
                  <h3 className="font-bold text-lg">RETAILFLOW POS</h3>
                  <p className="text-xs text-muted-foreground">{lastSale.timestamp.toLocaleString()}</p>
                </div>
                <div className="space-y-2">
                  {lastSale.items.map(item => (
                    <div key={item.id} className="flex justify-between">
                      <span>{item.quantity}x {item.name.substring(0, 20)}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-4 space-y-1">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${lastSale.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (10%):</span>
                    <span>${lastSale.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base mt-2">
                    <span>TOTAL:</span>
                    <span>${lastSale.total.toFixed(2)}</span>
                  </div>
                </div>
                <div className="text-center text-xs text-muted-foreground pt-4 uppercase">
                  Payment: {lastSale.paymentMethod}
                </div>
              </div>
              <p className="text-sm text-center text-muted-foreground italic">Thank you for your purchase!</p>
            </div>
          )}
          <DialogFooter>
            <Button className="w-full" onClick={() => setShowReceipt(false)}>Close & New Sale</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
