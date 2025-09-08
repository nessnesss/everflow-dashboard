"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, CheckCircle, Info } from "lucide-react"

interface ValidationDisplayProps {
  startDate: string
  endDate: string
  error?: string
}

export function ValidationDisplay({ startDate, endDate, error }: ValidationDisplayProps) {
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!startDate || !endDate) {
    return (
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Sélectionnez une période pour commencer l'analyse
        </AlertDescription>
      </Alert>
    )
  }

  // Calculer la durée
  const start = new Date(startDate)
  const end = new Date(endDate)
  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

  return (
    <Alert className="border-green-200 bg-green-50">
      <CheckCircle className="h-4 w-4 text-green-600" />
      <AlertDescription className="text-green-800">
        Période valide : {days} jour{days > 1 ? 's' : ''} sélectionné{days > 1 ? 's' : ''}
        ({start.toLocaleDateString('fr-FR')} - {end.toLocaleDateString('fr-FR')})
      </AlertDescription>
    </Alert>
  )
}