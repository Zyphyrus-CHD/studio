"use client"

import React, { useMemo } from 'react'
import { History, Search, Download, Calendar, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react'
import { usePOSStore } from '@/lib/store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'

export default function SalesHistoryPage() {
  const { sales } = usePOSStore()
  const [search, setSearch] = React.useState('')

  const filteredSales = useMemo(() => {
    return sales.filter(sale => 
      sale.id.toLowerCase().includes(search.toLowerCase()) || 
      sale.paymentMethod.toLowerCase().includes(search.toLowerCase())
    )
  }, [sales, search])

  const stats = useMemo(() => {
    const today = new Date().toDateString()
    const todaySales = sales.filter(s => s.timestamp.toDateString() === today)
    const revenue = todaySales.reduce((acc, s) => acc + s.total, 0)
    const transactions = todaySales.length
    const avgValue = transactions > 0 ? revenue / transactions : 0

    return { revenue, transactions, avgValue }
  }, [sales])

  return (
    <div className="flex-1 p-8 space-y-8 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales History</h1>
          <p className="text-muted-foreground mt-1">Review transaction logs and financial summaries.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Last 30 Days
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase flex items-center justify-between">
              Today's Revenue
              <ArrowUpRight className="h-4 w-4 text-success" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${stats.revenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">+12.5% from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase flex items-center justify-between">
              Transactions
              <Activity className="h-4 w-4 text-primary" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.transactions}</div>
            <p className="text-xs text-muted-foreground mt-1">Total orders processed today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase flex items-center justify-between">
              Average Order
              <ArrowDownRight className="h-4 w-4 text-warning" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${stats.avgValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">-3.2% vs last week</p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-card rounded-xl border p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by ID or payment method..." 
              className="pl-10" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Subtotal</TableHead>
                <TableHead>Tax</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    No transactions found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredSales.map(sale => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-mono text-xs text-primary">{sale.id}</TableCell>
                    <TableCell className="text-sm">
                      <div className="flex flex-col">
                        <span>{sale.timestamp.toLocaleDateString()}</span>
                        <span className="text-xs text-muted-foreground">{sale.timestamp.toLocaleTimeString()}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-normal">
                        {sale.items.reduce((acc, item) => acc + item.quantity, 0)} units
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge className={sale.paymentMethod === 'Card' ? 'bg-primary/10 text-primary border-none' : 'bg-success/10 text-success border-none'}>
                          {sale.paymentMethod}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">${sale.subtotal.toFixed(2)}</TableCell>
                    <TableCell className="text-muted-foreground">${sale.tax.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-bold">${sale.total.toFixed(2)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}