"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, UserPlus, Trash2, Send } from 'lucide-react'
import Header from "./Header"
import SidebarContent from "./SidebarContent"
import { db } from './firebase'
import { collection, getDocs, query, where, doc, getDoc, addDoc, deleteDoc } from 'firebase/firestore'
import { auth } from './firebase'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Label } from "@/components/ui/label"

const Beneficiaries = () => {
  const [user, setUser] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [beneficiaries, setBeneficiaries] = useState([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newBeneficiary, setNewBeneficiary] = useState({ name: "", upiId: "" })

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

    const fetchBeneficiaries = async () => {
      if (!user) return

      const beneficiariesCollection = collection(db, "beneficiaries")
      const beneficiariesQuery = query(beneficiariesCollection, where("userId", "==", auth.currentUser?.uid))
      const beneficiarySnapshot = await getDocs(beneficiariesQuery)
      const beneficiaryList = beneficiarySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setBeneficiaries(beneficiaryList)
    }

    fetchUserData().then(fetchBeneficiaries)
  }, [user])

  const handleAddBeneficiary = async () => {
    if (!newBeneficiary.name || !newBeneficiary.upiId) {
      alert("Please fill in all fields")
      return
    }

    try {
      await addDoc(collection(db, "beneficiaries"), {
        userId: auth.currentUser.uid,
        name: newBeneficiary.name,
        upiId: newBeneficiary.upiId,
        addedAt: new Date().toISOString()
      })
      
      setNewBeneficiary({ name: "", upiId: "" })
      setShowAddDialog(false)
      
      // Refresh beneficiaries list
      const beneficiariesCollection = collection(db, "beneficiaries")
      const beneficiariesQuery = query(beneficiariesCollection, where("userId", "==", auth.currentUser.uid))
      const beneficiarySnapshot = await getDocs(beneficiariesQuery)
      const beneficiaryList = beneficiarySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setBeneficiaries(beneficiaryList)
    } catch (error) {
      console.error("Error adding beneficiary:", error)
      alert("Failed to add beneficiary")
    }
  }

  const handleDeleteBeneficiary = async (beneficiaryId) => {
    try {
      await deleteDoc(doc(db, "beneficiaries", beneficiaryId))
      setBeneficiaries(beneficiaries.filter(b => b.id !== beneficiaryId))
    } catch (error) {
      console.error("Error deleting beneficiary:", error)
      alert("Failed to delete beneficiary")
    }
  }

  const filteredBeneficiaries = beneficiaries.filter(
    (beneficiary) =>
      beneficiary.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      beneficiary.upiId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-72 min-h-screen border-r border-gray-800 bg-gray-900">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <Header user={user} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-6 space-y-6"
        >
          <Card className="bg-gray-800 border-gray-700 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-2xl font-bold text-gray-100">Saved Beneficiaries</CardTitle>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search beneficiaries..."
                    className="pl-8 bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => setShowAddDialog(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add New
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredBeneficiaries.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">No beneficiaries found</p>
                    <p className="text-sm">Add your frequent contacts for quick transfers</p>
                  </div>
                ) : (
                  filteredBeneficiaries.map((beneficiary) => (
                    <Card key={beneficiary.id} className="bg-gray-700 border-gray-600 hover:bg-gray-600 transition-colors duration-200">
                      <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center space-x-4">
                          <div className="p-3 rounded-full bg-blue-500">
                            <span className="text-white font-bold text-lg">
                              {beneficiary.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-100">{beneficiary.name}</p>
                            <p className="text-sm text-gray-400">{beneficiary.upiId}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-gray-600 text-gray-300 hover:bg-blue-600 hover:text-white"
                            onClick={() => {
                              // Navigate to send money with pre-filled UPI ID
                              window.location.href = `/send-money?upi=${beneficiary.upiId}`
                            }}
                          >
                            <Send className="h-4 w-4 mr-1" />
                            Send
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-gray-800 border-gray-700">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-gray-100">Delete Beneficiary</AlertDialogTitle>
                                <AlertDialogDescription className="text-gray-400">
                                  Are you sure you want to remove {beneficiary.name} from your beneficiaries?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-gray-700 text-gray-100 border-gray-600">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteBeneficiary(beneficiary.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Add Beneficiary Dialog */}
      <AlertDialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <AlertDialogContent className="bg-gray-800 border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-gray-100">Add New Beneficiary</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Add a new contact to your beneficiaries list for quick transfers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-100">Name</Label>
              <Input
                id="name"
                placeholder="Enter beneficiary name"
                className="bg-gray-700 border-gray-600 text-gray-100"
                value={newBeneficiary.name}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="upiId" className="text-gray-100">UPI ID</Label>
              <Input
                id="upiId"
                placeholder="username@bank"
                className="bg-gray-700 border-gray-600 text-gray-100"
                value={newBeneficiary.upiId}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, upiId: e.target.value })}
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-700 text-gray-100 border-gray-600">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleAddBeneficiary}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Add Beneficiary
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default Beneficiaries
