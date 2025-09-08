"use client"

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface DailyProfitData {
  date: string
  profit: number
}

interface DailyProfitChartProps {
  data: DailyProfitData[]
  startDate: string
  endDate: string
}

export function DailyProfitChart({ data, startDate, endDate }: DailyProfitChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(value)
  }

  // Générer des données simulées basées sur la période réelle
  const generateDailyData = (): DailyProfitData[] => {
    if (!data || data.length === 0) return []
    
    const start = new Date(startDate)
    const end = new Date(endDate)
    const days = []
    
    // Calculer le nombre de jours entre les dates
    const timeDiff = end.getTime() - start.getTime()
    const dayCount = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1
    
    const totalProfit = data.reduce((sum, item) => sum + item.profit, 0)
    
    // Générer des données pour chaque jour
    for (let i = 0; i < dayCount; i++) {
      const currentDate = new Date(start)
      currentDate.setDate(start.getDate() + i)
      
      // Distribution aléatoire mais réaliste du profit total
      const randomFactor = 0.5 + Math.random() * 0.5 // Entre 0.5 et 1
      const dailyProfit = (totalProfit / dayCount) * randomFactor
      
      days.push({
        date: currentDate.toLocaleDateString('fr-FR', { 
          day: 'numeric', 
          month: 'short' 
        }),
        profit: dailyProfit
      })
    }
    
    return days
  }

  const dailyData = generateDailyData()

  if (dailyData.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-slate-500">
        <p>Aucune donnée disponible pour cette période</p>
      </div>
    )
  }

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={dailyData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            stroke="#666"
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            stroke="#666"
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => `$${value.toFixed(0)}`}
          />
          <Tooltip 
            formatter={(value: number) => [formatCurrency(value), 'Profit']}
            labelStyle={{ color: '#333' }}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
            }}
          />
          <Area 
            type="monotone" 
            dataKey="profit" 
            stroke="#00C49F" 
            fill="url(#colorProfit)" 
            strokeWidth={2}
          />
          <defs>
            <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00C49F" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#00C49F" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}