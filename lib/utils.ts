import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Validation des dates
export interface DateValidationResult {
  isValid: boolean
  error?: string
}

export function validateDateRange(startDate: string, endDate: string): DateValidationResult {
  // Vérifier que les dates sont fournies
  if (!startDate || !endDate) {
    return {
      isValid: false,
      error: "Les dates de début et de fin sont obligatoires"
    }
  }

  // Vérifier le format des dates
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
    return {
      isValid: false,
      error: "Format de date invalide. Utilisez le format YYYY-MM-DD"
    }
  }

  const start = new Date(startDate)
  const end = new Date(endDate)
  const today = new Date()
  
  // Réinitialiser l'heure à 00:00:00 pour une comparaison précise
  today.setHours(0, 0, 0, 0)
  start.setHours(0, 0, 0, 0)
  end.setHours(0, 0, 0, 0)

  // Vérifier que les dates sont valides
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return {
      isValid: false,
      error: "Une ou plusieurs dates sont invalides"
    }
  }

  // La date de début ne peut pas être après la date de fin
  if (start > end) {
    return {
      isValid: false,
      error: "La date de début ne peut pas être postérieure à la date de fin"
    }
  }

  // Aucune date ne peut être dans le futur
  if (start > today) {
    return {
      isValid: false,
      error: "La date de début ne peut pas être dans le futur"
    }
  }

  if (end > today) {
    return {
      isValid: false,
      error: "La date de fin ne peut pas être dans le futur"
    }
  }

  // Vérifier que la période n'est pas trop longue (ex: max 1 an)
  const oneYear = 365 * 24 * 60 * 60 * 1000 // 1 an en millisecondes
  if ((end.getTime() - start.getTime()) > oneYear) {
    return {
      isValid: false,
      error: "La période sélectionnée ne peut pas dépasser 1 an"
    }
  }

  // Vérifier que ce n'est pas trop ancien (ex: max 2 ans dans le passé)
  const twoYearsAgo = new Date()
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2)
  twoYearsAgo.setHours(0, 0, 0, 0)

  if (start < twoYearsAgo) {
    return {
      isValid: false,
      error: "Les données ne sont disponibles que pour les 2 dernières années"
    }
  }

  return { isValid: true }
}

export function getMaxDate(): string {
  const today = new Date()
  return today.toISOString().split('T')[0]
}

export function getMinDate(): string {
  const twoYearsAgo = new Date()
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2)
  return twoYearsAgo.toISOString().split('T')[0]
}

export function getDefaultStartDate(): string {
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  return thirtyDaysAgo.toISOString().split('T')[0]
}

export function getDefaultEndDate(): string {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return yesterday.toISOString().split('T')[0]
}