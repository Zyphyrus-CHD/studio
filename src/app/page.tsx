"use client"

import React, { useMemo } from 'react'
import { ShoppingCart, Package, Users, TrendingUp, AlertCircle, PlusCircle, History } from 'lucide-react'
import { usePOSStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

export default function DashboardPage() {
  const { products, sales } = usePOSStore()

  const metrics = useMemo(() => {
    const totalSales = sales.reduce((acc, s) => acc + s.total, 0)
    const lowStockCount = products.filter(p => p.stock < 5 && p.stock > 0).length
    const outOfStockCount = products.filter(p => p.stock <= 0).length
    
    return {
      totalSales,
      lowStockCount,
      outOfStockCount,
      orderCount: sales.length,
      itemCount: products.length
    }
  }, [products, sales])

  return (
    <div className="flex-1 p-8 space-y-8 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back, Admin. Here is what's happening today.</p>
        </div>
        <div className="flex gap-4">
          <Button asChild variant="outline" size="lg" className="rounded-xl font-bold uppercase tracking-wider">
            <Link href="/inventory" className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5" />
              Inventory
            </Link>
          </Button>
          <Button asChild size="lg" className="rounded-xl font-bold uppercase tracking-wider shadow-lg shadow-primary/20">
            <Link href="/checkout" className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              New Sale
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Gross Revenue" 
          value={`$${metrics.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} 
          description="+18% from last month" 
          icon={<TrendingUp className="h-5 w-5 text-success" />} 
        />
        <StatCard 
          title="Total Orders" 
          value={metrics.orderCount.toString()} 
          description="Successful transactions" 
          icon={<History className="h-5 w-5 text-primary" />} 
        />
        <StatCard 
          title="Unique Products" 
          value={metrics.itemCount.toString()} 
          description="Active inventory items" 
          icon={<Package className="h-5 w-5 text-muted-foreground" />} 
        />
        <StatCard 
          title="User Sessions" 
          value="12" 
          description="Active cashiers online" 
          icon={<Users className="h-5 w-5 text-muted-foreground" />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 overflow-hidden border-none bg-secondary/10">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="px-6 space-y-4 pb-6">
              {sales.slice(0, 5).map(sale => (
                <div key={sale.id} className="flex items-center justify-between p-4 bg-background rounded-xl border border-border/50">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {sale.paymentMethod[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Sale #{sale.id.split('-')[1]}</p>
                      <p className="text-xs text-muted-foreground">{sale.timestamp.toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${sale.total.toFixed(2)}</p>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">{sale.paymentMethod}</p>
                  </div>
                </div>
              ))}
              {sales.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">No recent sales recorded today.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-warning/5 border-warning/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-warning text-lg">
                <AlertCircle className="h-5 w-5" />
                Inventory Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {metrics.lowStockCount > 0 && (
                <div className="flex items-center justify-between p-3 bg-background rounded-lg border border-warning/30">
                  <span className="text-sm font-medium">Low Stock Items</span>
                  <Badge variant="outline" className="bg-warning text-warning-foreground border-none px-2">{metrics.lowStockCount}</Badge>
                </div>
              )}
              {metrics.outOfStockCount > 0 && (
                <div className="flex items-center justify-between p-3 bg-background rounded-lg border border-destructive/30">
                  <span className="text-sm font-medium text-destructive">Out of Stock</span>
                  <Badge variant="destructive" className="border-none px-2">{metrics.outOfStockCount}</Badge>
                </div>
              )}
              {metrics.lowStockCount === 0 && metrics.outOfStockCount === 0 ? (
                <div className="text-sm text-center py-4 text-muted-foreground">Stock levels are healthy.</div>
              ) : (
                <Button asChild variant="ghost" size="sm" className="w-full text-warning hover:bg-warning/10">
                  <Link href="/inventory">Review Inventory</Link>
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2">
              <Button asChild variant="secondary" className="justify-start gap-3 h-12">
                <Link href="/inventory">
                  <Package className="h-4 w-4" />
                  Manage Inventory
                </Link>
              </Button>
              <Button asChild variant="secondary" className="justify-start gap-3 h-12">
                <Link href="/sales">
                  <History className="h-4 w-4" />
                  View Sale Reports
                </Link>
              </Button>
              <Button asChild variant="secondary" className="justify-start gap-3 h-12">
                <Link href="/checkout">
                  <PlusCircle className="h-4 w-4" />
                  New Transaction
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, description, icon }: { title: string, value: string, description: string, icon: React.ReactNode }) {
  return (
    <Card className="relative overflow-hidden group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
      <div className="absolute bottom-0 left-0 h-1 w-0 bg-primary group-hover:w-full transition-all duration-300" />
    </Card>
  )
}
