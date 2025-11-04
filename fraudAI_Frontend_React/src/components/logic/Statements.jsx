"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Download, Filter, FileText } from 'lucide-react'
import Header from "./Header"
import SidebarContent from "./SidebarContent"
import { db } from './firebase'
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore'
import { auth } from './firebase'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"

const Statements = () => {
  const [user, setUser] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [filterPeriod, setFilterPeriod] = useState("all")
  const [filterType, setFilterType] = useState("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  useEffect(() => {
    const fetchUserData = async () => {
      const currentUser = auth.currentUser
      if (currentUser) {
        const userRef = doc(db, "users", currentUser.uid)
        const userDoc = await getDoc(userRef)
        if (userDoc.exists()) {
          setUser(userDoc.data())
        }
      }
    }

    const fetchTransactions = async () => {
      if (!user) return

      const transactionsCollection = collection(db, "transactions")
      const transactionsQuery = query(transactionsCollection, where("senderUPI", "==", user.upiId))
      const transactionSnapshot = await getDocs(transactionsQuery)
      const transactionList = transactionSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setTransactions(transactionList)
    }

    fetchUserData().then(fetchTransactions)
  }, [user])

  const filterTransactionsByPeriod = (transactions) => {
    const now = new Date()
    let filtered = transactions

    switch (filterPeriod) {
      case "today": {
        filtered = transactions.filter(t => {
          const txDate = new Date(t.timestamp?.seconds * 1000 || t.timestamp)
          return txDate.toDateString() === now.toDateString()
        })
        break
      }
      case "week": {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        filtered = transactions.filter(t => {
          const txDate = new Date(t.timestamp?.seconds * 1000 || t.timestamp)
          return txDate >= weekAgo
        })
        break
      }
      case "month": {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        filtered = transactions.filter(t => {
          const txDate = new Date(t.timestamp?.seconds * 1000 || t.timestamp)
          return txDate >= monthAgo
        })
        break
      }
      case "custom": {
        if (startDate && endDate) {
          filtered = transactions.filter(t => {
            const txDate = new Date(t.timestamp?.seconds * 1000 || t.timestamp)
            return txDate >= new Date(startDate) && txDate <= new Date(endDate)
          })
        }
        break
      }
      default:
        filtered = transactions
    }

    if (filterType !== "all") {
      filtered = filtered.filter(t => t.status === filterType)
    }

    return filtered
  }

  const filteredTransactions = filterTransactionsByPeriod(transactions)

  const calculateTotals = () => {
    const sent = filteredTransactions
      .filter(t => t.status === "completed")
      .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0)
    const pending = filteredTransactions
      .filter(t => t.status === "pending")
      .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0)
    const failed = filteredTransactions
      .filter(t => t.status === "failed")
      .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0)
    
    return { sent, pending, failed, total: sent + pending }
  }

  const totals = calculateTotals()

  const downloadStatement = () => {
    const csvContent = [
      ["Date", "Recipient UPI", "Amount", "Status", "Remarks"],
      ...filteredTransactions.map(t => [
        new Date(t.timestamp?.seconds * 1000 || t.timestamp).toLocaleString(),
        t.recipientUPI,
        `₹${t.amount}`,
        t.status,
        t.remarks || "N/A"
      ])
    ].map(row => row.join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `statement_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100">
      <aside className="hidden md:flex flex-col w-72 min-h-screen border-r border-gray-800 bg-gray-900">
        <SidebarContent />
      </aside>

      <main className="flex-1 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <Header user={user} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-6 space-y-6"
        >
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-400">Total Sent</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-500">₹{totals.sent.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-400">Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-yellow-500">₹{totals.pending.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-400">Failed</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-red-500">₹{totals.failed.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-400">Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-blue-500">{filteredTransactions.length}</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter Statement
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Period</Label>
                  <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                    <SelectTrigger className="bg-gray-700 border-gray-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">Last 7 Days</SelectItem>
                      <SelectItem value="month">Last 30 Days</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="bg-gray-700 border-gray-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button 
                    onClick={downloadStatement}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download CSV
                  </Button>
                </div>
              </div>

              {filterPeriod === "custom" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      className="bg-gray-700 border-gray-600"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Input
                      type="date"
                      className="bg-gray-700 border-gray-600"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Transactions Table */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Transaction Statement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left p-3 text-gray-400 font-semibold">Date & Time</th>
                      <th className="text-left p-3 text-gray-400 font-semibold">Recipient UPI</th>
                      <th className="text-left p-3 text-gray-400 font-semibold">Amount</th>
                      <th className="text-left p-3 text-gray-400 font-semibold">Status</th>
                      <th className="text-left p-3 text-gray-400 font-semibold">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-gray-400">
                          No transactions found for selected filters
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((transaction) => (
                        <tr key={transaction.id} className="border-b border-gray-700 hover:bg-gray-750">
                          <td className="p-3 text-gray-300">
                            {new Date(transaction.timestamp?.seconds * 1000 || transaction.timestamp).toLocaleString()}
                          </td>
                          <td className="p-3 text-gray-300">{transaction.recipientUPI}</td>
                          <td className="p-3 font-semibold text-gray-100">₹{transaction.amount}</td>
                          <td className="p-3">
                            <Badge
                              className={
                                transaction.status === "completed"
                                  ? "bg-green-500/20 text-green-400 border-green-500/50"
                                  : transaction.status === "pending"
                                  ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
                                  : "bg-red-500/20 text-red-400 border-red-500/50"
                              }
                            >
                              {transaction.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-gray-400">{transaction.remarks || "N/A"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}

export default Statements
