// AI utility functions for energy optimization

export interface EnergyPrediction {
  timestamp: string
  predicted: number
  confidence: number
}

export interface TradingRecommendation {
  action: "buy" | "sell"
  amount: number
  price: number
  confidence: number
  reason: string
}

export interface DeviceAnomaly {
  deviceId: string
  deviceName: string
  anomalyType: string
  severity: "low" | "medium" | "high"
  recommendation: string
}

// Simulate AI-powered consumption prediction
export function predictConsumption(historicalData: number[]): EnergyPrediction[] {
  const predictions: EnergyPrediction[] = []
  const average = historicalData.reduce((a, b) => a + b, 0) / historicalData.length
  const variance = Math.sqrt(
    historicalData.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / historicalData.length,
  )

  for (let i = 0; i < 24; i++) {
    const trend = Math.sin((i / 24) * Math.PI * 2) * variance
    const predicted = average + trend + (Math.random() - 0.5) * variance * 0.5
    predictions.push({
      timestamp: `${i}:00`,
      predicted: Math.max(0, predicted),
      confidence: 0.85 + Math.random() * 0.1,
    })
  }

  return predictions
}

// Generate trading recommendations based on market conditions
export function generateTradingRecommendation(
  currentPrice: number,
  historicalPrices: number[],
  batterySOC: number,
): TradingRecommendation | null {
  const average = historicalPrices.reduce((a, b) => a + b, 0) / historicalPrices.length
  const priceChange = ((currentPrice - average) / average) * 100

  if (priceChange > 10 && batterySOC > 50) {
    return {
      action: "sell",
      amount: Math.floor(batterySOC * 0.5),
      price: currentPrice,
      confidence: 0.88,
      reason: "Price is 10% above average and battery has sufficient charge",
    }
  }

  if (priceChange < -10 && batterySOC < 50) {
    return {
      action: "buy",
      amount: Math.floor((100 - batterySOC) * 0.5),
      price: currentPrice,
      confidence: 0.82,
      reason: "Price is 10% below average and battery has capacity",
    }
  }

  return null
}

// Detect anomalies in device performance
export function detectDeviceAnomalies(
  deviceId: string,
  deviceName: string,
  currentEfficiency: number,
  historicalEfficiency: number[],
): DeviceAnomaly | null {
  const average = historicalEfficiency.reduce((a, b) => a + b, 0) / historicalEfficiency.length
  const stdDev = Math.sqrt(
    historicalEfficiency.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / historicalEfficiency.length,
  )

  const zScore = Math.abs((currentEfficiency - average) / stdDev)

  if (zScore > 2) {
    const severity = zScore > 3 ? "high" : "medium"
    return {
      deviceId,
      deviceName,
      anomalyType: currentEfficiency < average ? "Performance Degradation" : "Unexpected Spike",
      severity,
      recommendation:
        severity === "high"
          ? "Schedule immediate maintenance"
          : "Monitor closely and schedule maintenance within 48 hours",
    }
  }

  return null
}

// Generate optimization recommendations
export function generateOptimizationRecommendations(peakHourConsumption: number, offPeakCapacity: number): string[] {
  const recommendations: string[] = []

  if (peakHourConsumption > 5) {
    recommendations.push(`Shift ${Math.round(peakHourConsumption * 0.3)} kWh to off-peak hours for 15-20% savings`)
  }

  if (offPeakCapacity > 2) {
    recommendations.push("Charge battery during off-peak hours to maximize revenue during peak hours")
  }

  recommendations.push("Enable smart scheduling for HVAC systems to reduce peak consumption")
  recommendations.push("Consider upgrading to smart appliances for automated load management")

  return recommendations
}
