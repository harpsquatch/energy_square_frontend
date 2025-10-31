# Community Configuration - Quick Reference

## 🚀 Quick Start

1. **Access**: Click "Community Config" in sidebar
2. **Validate**: Always click "Validate" before saving
3. **Save**: Click "Save Changes" to apply
4. **Reset**: Use "Reset" to return to defaults

## 📊 Key Parameters

### Community Size
- **Total Households**: 1 - 10,000
- **Average Household Size**: 1.0 - 10.0 people

### Solar Configuration
- **Households with Solar**: 0 - Total Households
- **Solar Capacity per Household**: 0 - 50 kW
- **Panel Efficiency**: 10% - 50%
- **Panel Area per Household**: 0 - 200 m²

### Energy Consumption
- **Average Consumption**: 0 - 20 kW per household
- **Peak Consumption**: Average - 50 kW per household

### Battery Storage
- **Battery Capacity per Household**: 0 - 100 kWh
- **Battery Efficiency**: 50% - 100%

### Scaling Factors
- **Regional Scaling**: 0.00001 - 0.01 (start with 0.0001)
- **Demand Scaling**: 0.01 - 1.0 (usually 0.25)
- **Trading Volume**: 0% - 100% (typically 10-20%)
- **Energy Price**: 0 - 2 €/kWh

## ⚠️ Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| Solar households > Total households | Reduce solar households or increase total |
| Peak consumption < Average consumption | Increase peak to 1.5-2x average |
| Regional scaling > 1% | Reduce to 0.0001 (0.01%) |
| Solar capacity > 2x consumption | Review solar capacity or increase consumption |

## 🎯 Typical Values

### Small Community (100-500 households)
- Total Households: 200-500
- Solar Coverage: 30-60%
- Solar Capacity: 6-8 kW per household
- Average Consumption: 3-4 kW per household
- Regional Scaling: 0.0001

### Medium Community (500-1000 households)
- Total Households: 500-1000
- Solar Coverage: 40-70%
- Solar Capacity: 7-10 kW per household
- Average Consumption: 3.5-4.5 kW per household
- Regional Scaling: 0.0002

### Large Community (1000+ households)
- Total Households: 1000+
- Solar Coverage: 50-80%
- Solar Capacity: 8-12 kW per household
- Average Consumption: 4-5 kW per household
- Regional Scaling: 0.0005

## 🔧 Step-by-Step Setup

1. **Community Tab**: Enter household count and size
2. **Solar Tab**: Count solar households and set capacity
3. **Consumption Tab**: Set average and peak consumption
4. **Storage Tab**: Enter battery capacity and efficiency
5. **Scaling Tab**: Use default values initially
6. **Validate**: Check for issues and warnings
7. **Save**: Apply changes to dashboard

## 📈 Real-time Metrics

Watch these metrics update as you configure:
- **Total Population**: Households × Average Size
- **Solar Coverage**: Solar Households / Total Households
- **Total Solar Capacity**: Solar Households × Capacity per Household
- **Total Consumption**: Total Households × Average Consumption
- **Total Battery Capacity**: Total Households × Battery per Household

## 🆘 Emergency Reset

If configuration gets messed up:
1. Click **"Reset"** button
2. Configuration returns to defaults
3. Start over with your actual values
4. Remember to **Validate** and **Save**

---

**Remember**: Always validate before saving! 🎯
