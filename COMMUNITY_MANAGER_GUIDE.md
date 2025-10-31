# Community Manager Configuration Guide

## Overview

This guide will help you configure your energy community parameters through the Energy Square platform. As a community manager, you can adjust settings that directly impact how energy generation, consumption, and trading are calculated for your community.

## Getting Started

### Accessing the Configuration Interface

1. **Login** to the Energy Square platform
2. **Click** on "Community Config" in the left sidebar
3. **Navigate** through the 5 configuration tabs to adjust your community settings

### Understanding the Interface

The configuration interface is organized into 5 main sections:
- **Community**: Basic demographics and structure
- **Solar**: Solar panel specifications and capacity
- **Consumption**: Energy consumption patterns
- **Storage**: Battery storage configuration
- **Scaling**: Advanced calculation parameters

## Configuration Sections

### 1. Community Size

**Purpose**: Define your community's basic structure and demographics.

#### Key Parameters

| Parameter | Description | Range | Example |
|-----------|-------------|-------|---------|
| **Total Households** | Number of households in your community | 1 - 10,000 | 500 |
| **Average Household Size** | Average number of people per household | 1.0 - 10.0 | 2.5 |

#### Real-time Metrics
- **Total Population**: Automatically calculated (households × average size)
- **Solar Coverage**: Percentage of households with solar panels
- **Community Scale**: Visual representation of your community size

#### Best Practices
- Use actual census data when available
- Update when new households join the community
- Consider seasonal variations in household size

### 2. Solar Panel Configuration

**Purpose**: Configure solar panel specifications and community solar capacity.

#### Key Parameters

| Parameter | Description | Range | Example |
|-----------|-------------|-------|---------|
| **Households with Solar** | Number of households with solar panels | 0 - Total Households | 300 |
| **Solar Capacity per Household** | Average solar capacity per household (kW) | 0 - 50 kW | 8.0 |
| **Panel Efficiency** | Solar panel efficiency rating | 10% - 50% | 20% |
| **Panel Area per Household** | Solar panel area per household (m²) | 0 - 200 m² | 40 |

#### Real-time Metrics
- **Total Solar Capacity**: Automatically calculated (households × capacity)
- **Solar Penetration**: Percentage of households with solar
- **Efficiency Impact**: How panel efficiency affects generation

#### Best Practices
- Use actual installation data from your community
- Update when new solar installations are completed
- Match efficiency to your actual panel specifications
- Consider roof space limitations for area calculations

### 3. Energy Consumption

**Purpose**: Define how much energy your community consumes.

#### Key Parameters

| Parameter | Description | Range | Example |
|-----------|-------------|-------|---------|
| **Average Consumption** | Average energy consumption per household (kW) | 0 - 20 kW | 3.5 |
| **Peak Consumption** | Peak energy consumption per household (kW) | Average - 50 kW | 7.0 |

#### Real-time Metrics
- **Total Community Consumption**: Automatically calculated
- **Average per Household**: Shows current average consumption
- **Peak vs Average Ratio**: Indicates consumption variability

#### Best Practices
- Use historical energy bills to determine averages
- Peak consumption should be 1.5-2x average consumption
- Consider seasonal variations (higher in summer/winter)
- Update when major appliances or heating systems change

### 4. Battery Storage

**Purpose**: Configure community battery storage systems.

#### Key Parameters

| Parameter | Description | Range | Example |
|-----------|-------------|-------|---------|
| **Battery Capacity per Household** | Battery storage per household (kWh) | 0 - 100 kWh | 10 |
| **Battery Efficiency** | Round-trip efficiency | 50% - 100% | 95% |

#### Real-time Metrics
- **Total Battery Capacity**: Automatically calculated
- **Storage Coverage**: How much of community consumption can be stored

#### Best Practices
- Use actual battery installation data
- Modern lithium batteries typically have 90-95% efficiency
- Consider both individual and community-scale storage
- Update when new storage systems are installed

### 5. Scaling Factors

**Purpose**: Advanced parameters that affect energy calculations.

#### Key Parameters

| Parameter | Description | Range | Example |
|-----------|-------------|-------|---------|
| **Regional to Community Scaling** | How regional demand scales to your community | 0.00001 - 0.01 | 0.0001 |
| **Demand Scaling Factor** | Historical demand data scaling | 0.01 - 1.0 | 0.25 |
| **Trading Volume Percentage** | Percentage of production traded | 0% - 100% | 10% |
| **Average Energy Price** | Average energy price (€/kWh) | 0 - 2 €/kWh | 0.25 |

#### Real-time Metrics
- **Regional Scaling**: Shows what percentage of regional demand you represent
- **Trading Volume**: Percentage of energy production that gets traded

#### Best Practices
- **Regional Scaling**: Start with 0.0001 (0.01% of regional demand) for small communities
- **Trading Volume**: 10-20% is typical for most communities
- **Energy Price**: Use current market rates in your region
- **Demand Scaling**: Usually keep at 0.25 unless you have specific data

## Validation and Safety

### Configuration Validation

Before saving changes, always click the **"Validate"** button to check for:

#### Issues (Must Fix)
- Solar households exceeding total households
- Peak consumption less than average consumption
- Invalid parameter ranges

#### Warnings (Review)
- Regional scaling factor seems high (>1% of regional demand)
- Solar capacity more than 2x community consumption
- Battery capacity per household seems high (>50 kWh)

### Safety Features

- **Input Validation**: All fields have min/max limits
- **Cross-field Validation**: Related parameters are checked together
- **Reset Option**: One-click return to default values
- **Real-time Feedback**: Immediate validation as you type

## Common Configuration Scenarios

### Scenario 1: New Community Setup

**Initial Configuration:**
```
Total Households: 200
Average Household Size: 2.5
Households with Solar: 50
Solar Capacity per Household: 6 kW
Average Consumption: 3.0 kW
Peak Consumption: 5.0 kW
Regional Scaling: 0.0001
```

### Scenario 2: Solar Expansion

**After Solar Installation:**
```
Households with Solar: 50 → 150
Solar Capacity per Household: 6 → 8 kW
Panel Efficiency: 20% → 25%
```

### Scenario 3: Community Growth

**After New Households Join:**
```
Total Households: 200 → 300
Households with Solar: 150 → 200
Average Consumption: 3.0 → 3.2 kW
```

### Scenario 4: Efficiency Improvements

**After Panel Upgrade:**
```
Panel Efficiency: 20% → 30%
Panel Area per Household: 40 → 35 m²
Battery Efficiency: 90% → 95%
```

## Step-by-Step Configuration Process

### 1. Initial Setup
1. **Access** Community Config from sidebar
2. **Start** with Community tab
3. **Enter** your actual household count
4. **Set** realistic household size
5. **Validate** configuration

### 2. Solar Configuration
1. **Navigate** to Solar tab
2. **Count** households with solar panels
3. **Enter** actual solar capacity per household
4. **Set** panel efficiency (check panel specifications)
5. **Calculate** panel area (roof space available)

### 3. Consumption Setup
1. **Navigate** to Consumption tab
2. **Review** historical energy bills
3. **Set** realistic average consumption
4. **Estimate** peak consumption (1.5-2x average)
5. **Validate** configuration

### 4. Storage Configuration
1. **Navigate** to Storage tab
2. **Enter** actual battery capacity
3. **Set** battery efficiency (90-95% for lithium)
4. **Review** total storage capacity

### 5. Scaling Parameters
1. **Navigate** to Scaling tab
2. **Start** with default values
3. **Adjust** regional scaling based on community size
4. **Set** trading volume (10-20% typical)
5. **Use** current market energy prices

### 6. Final Validation
1. **Click** "Validate" button
2. **Review** any issues or warnings
3. **Fix** any critical issues
4. **Save** configuration
5. **Monitor** dashboard for realistic values

## Troubleshooting

### Common Issues

#### "Solar households exceed total households"
- **Cause**: More solar households than total households
- **Fix**: Reduce solar households or increase total households

#### "Peak consumption less than average consumption"
- **Cause**: Peak consumption should be higher than average
- **Fix**: Increase peak consumption to be 1.5-2x average

#### "Regional scaling factor seems high"
- **Cause**: Scaling factor >1% of regional demand
- **Fix**: Reduce to 0.0001 (0.01%) for small communities

#### "Solar capacity more than 2x community consumption"
- **Cause**: Very high solar capacity relative to consumption
- **Fix**: Review solar capacity or increase consumption estimates

### Getting Help

If you encounter issues:
1. **Check** the validation results
2. **Review** the parameter ranges
3. **Use** the reset button to return to defaults
4. **Contact** technical support if problems persist

## Best Practices Summary

### Do's ✅
- Use actual data from your community
- Validate configuration before saving
- Start with conservative estimates
- Update when community changes
- Monitor dashboard after changes

### Don'ts ❌
- Don't guess parameter values
- Don't ignore validation warnings
- Don't set unrealistic values
- Don't skip the validation step
- Don't forget to save changes

## Impact on Dashboard

Your configuration directly affects:
- **Current Generation**: Based on solar capacity and efficiency
- **Current Consumption**: Based on household consumption patterns
- **Net Balance**: Generation minus consumption
- **Grid Export**: Surplus energy sold to grid
- **Source Breakdown**: Solar vs grid energy percentages
- **24h Energy Flow**: Historical energy patterns
- **Marketplace Activity**: Trading volume and pricing

## Regular Maintenance

### Monthly Reviews
- Check if household count is accurate
- Verify solar installations are recorded
- Review consumption patterns

### Quarterly Updates
- Update solar capacity if new installations
- Adjust consumption based on seasonal changes
- Review scaling factors

### Annual Reviews
- Complete configuration audit
- Update all parameters with latest data
- Review and adjust scaling factors

---

**Need Help?** Contact your technical administrator or refer to the technical documentation for advanced configuration options.
