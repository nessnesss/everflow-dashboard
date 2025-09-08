"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts"

interface PieChartData {
  name: string
  profit: number
}

interface PieChartComponentProps {
  data: PieChartData[]
  title: string
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C', '#8DD1E1', '#D084D0']

export function PieChartComponent({ data, title }: PieChartComponentProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  // Filtrer les données avec profit > 0 et limiter à 8 éléments max
  const filteredData = data
    .filter(item => item.profit > 0)
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 8)

  if (filteredData.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-slate-500">
        <div className="text-center">
          <p className="font-medium">Aucune donnée disponible</p>
          <p className="text-sm text-slate-400 mt-2">
            Aucun profit positif trouvé pour {title.toLowerCase()}
          </p>
        </div>
      </div>
    )
  }

  const CustomLabel = ({ name, percent }: any) => {
    return percent > 5 ? `${(percent * 100).toFixed(0)}%` : ''
  }

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={filteredData}
            cx="50%"
            cy="50%"
            outerRadius={100}
            innerRadius={50}
            dataKey="profit"
            nameKey="name"
            label={CustomLabel}
            labelLine={false}
          >
            {filteredData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [formatCurrency(value), 'Profit']}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
            }}
          />
          <Legend 
            wrapperStyle={{ fontSize: '12px' }}
            formatter={(value) => value.length > 20 ? `${value.substring(0, 20)}...` : value}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}