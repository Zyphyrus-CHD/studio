"use client"

import React, { useState } from 'react'
import { Plus, Search, Filter, Pencil, Trash2, AlertTriangle, Sparkles, Loader2 } from 'lucide-react'
import { usePOSStore } from '@/lib/store'
import { Product } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { adminGenerateProductDetails } from '@/ai/flows/admin-generate-product-details-flow'
import { Textarea } from '@/components/ui/textarea'

export default function InventoryPage() {
  const { products, addProduct, updateProduct } = usePOSStore()
  const [search, setSearch] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    sku: '',
    category: 'Electronics',
    price: 0,
    stock: 0,
    description: ''
  })

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  )

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product)
      setFormData(product)
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        sku: '',
        category: 'Electronics',
        price: 0,
        stock: 0,
        description: ''
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.sku) {
      toast({ title: "Error", description: "Name and SKU are required", variant: "destructive" })
      return
    }

    if (editingProduct) {
      updateProduct(formData as Product)
      toast({ title: "Product Updated", description: "The product has been updated successfully." })
    } else {
      addProduct(formData as Omit<Product, 'id'>)
      toast({ title: "Product Added", description: "New product has been added to inventory." })
    }
    setIsDialogOpen(false)
  }

  const handleAIEnhance = async () => {
    if (!formData.name) {
      toast({ title: "Input Required", description: "Please enter a product name first.", variant: "destructive" })
      return
    }

    setIsEnhancing(true)
    try {
      const result = await adminGenerateProductDetails({
        productName: formData.name,
        basicDetails: formData.description
      })

      setFormData(prev => ({
        ...prev,
        description: result.productDescription,
        category: result.suggestedCategories[0] || prev.category
      }))

      toast({
        title: "AI Enhancement Success",
        description: "Suggested category and description generated.",
      })
    } catch (error) {
      toast({
        title: "AI Enhancement Failed",
        description: "Could not generate details at this time.",
        variant: "destructive"
      })
    } finally {
      setIsEnhancing(false)
    }
  }

  return (
    <div className="flex-1 p-8 space-y-8 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground mt-1">Track, edit, and manage your product stock levels.</p>
        </div>
        <Button onClick={() => handleOpenDialog()} size="lg" className="h-12 px-6 rounded-xl font-bold uppercase tracking-wide flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Add Product
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col justify-between">
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Total Products</p>
          <p className="text-3xl font-bold">{products.length}</p>
        </Card>
        <Card className="p-4 flex flex-col justify-between border-warning/50 bg-warning/5">
          <p className="text-sm text-warning font-medium uppercase tracking-wider">Low Stock Alerts</p>
          <p className="text-3xl font-bold text-warning">{products.filter(p => p.stock < 5 && p.stock > 0).length}</p>
        </Card>
        <Card className="p-4 flex flex-col justify-between border-destructive/50 bg-destructive/5">
          <p className="text-sm text-destructive font-medium uppercase tracking-wider">Out of Stock</p>
          <p className="text-3xl font-bold text-destructive">{products.filter(p => p.stock <= 0).length}</p>
        </Card>
        <Card className="p-4 flex flex-col justify-between">
          <p className="text-sm text-primary font-medium uppercase tracking-wider">Inventory Value</p>
          <p className="text-3xl font-bold text-primary">${products.reduce((acc, p) => acc + (p.price * p.stock), 0).toLocaleString()}</p>
        </Card>
      </div>

      <div className="bg-card rounded-xl border p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, SKU, or category..." 
              className="pl-10" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>

        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock Level</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map(product => {
                const isLowStock = product.stock < 5 && product.stock > 0
                const isOutOfStock = product.stock <= 0

                return (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span>{product.name}</span>
                        {isLowStock && (
                          <span className="text-[10px] text-warning font-bold flex items-center gap-1">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            LOW STOCK
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{product.sku}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{product.category}</Badge>
                    </TableCell>
                    <TableCell>${product.price.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${isOutOfStock ? 'bg-destructive' : isLowStock ? 'bg-warning' : 'bg-success'}`}
                            style={{ width: `${Math.min((product.stock / 50) * 100, 100)}%` }}
                          />
                        </div>
                        <span className={`text-sm font-bold ${isOutOfStock ? 'text-destructive' : isLowStock ? 'text-warning' : ''}`}>
                          {product.stock}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenDialog(product)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Product Editor Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
            <DialogDescription>
              Fill in the product details below. Use the AI tool to auto-generate descriptions.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="name">Product Name</Label>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    className="text-primary hover:text-primary/80 flex items-center gap-1"
                    onClick={handleAIEnhance}
                    disabled={isEnhancing}
                  >
                    {isEnhancing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                    AI Enhance
                  </Button>
                </div>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  placeholder="e.g. Wireless Headphones"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input 
                  id="sku" 
                  value={formData.sku} 
                  onChange={(e) => setFormData({...formData, sku: e.target.value})} 
                  placeholder="ELEC-001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Apparel">Apparel</SelectItem>
                    <SelectItem value="Home & Living">Home & Living</SelectItem>
                    <SelectItem value="Groceries">Groceries</SelectItem>
                    <SelectItem value="Accessories">Accessories</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input 
                  id="price" 
                  type="number" 
                  step="0.01"
                  value={formData.price} 
                  onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Initial Stock</Label>
                <Input 
                  id="stock" 
                  type="number" 
                  value={formData.stock} 
                  onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value)})} 
                />
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description" 
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  placeholder="Short product summary..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save Product</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Card({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-xl border bg-card text-card-foreground shadow-sm ${className}`} {...props}>
      {children}
    </div>
  )
}
