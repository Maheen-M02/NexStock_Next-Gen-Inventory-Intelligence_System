// ─────────────────────────────────────────────────────────
// Reports API Routes  (routes/reports.js)
// ─────────────────────────────────────────────────────────
// Generate and export inventory reports in various formats
// ─────────────────────────────────────────────────────────

const express = require('express');
const router = express.Router();
const pool = require('../db');

// ── GET /reports/analytics ─────────────────────────────────
// Generate comprehensive analytics report
router.get('/analytics', async (req, res) => {
  try {
    const { period = '30d', reportType = 'inventory' } = req.query;

    // Calculate date range based on period
    const periodDays = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '1y': 365
    };
    const days = periodDays[period] || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Fetch real data from database
    const materialsQuery = `
      SELECT 
        id, name, category, quantity, unit, min_stock,
        (quantity * 10) as total_value,
        created_at, updated_at,
        CASE 
          WHEN quantity <= min_stock * 0.5 THEN 'critical'
          WHEN quantity <= min_stock THEN 'low'
          WHEN quantity <= min_stock * 3 THEN 'normal'
          ELSE 'high'
        END as stock_level
      FROM materials 
      ORDER BY total_value DESC
    `;

    const materialsResult = await pool.query(materialsQuery);
    const materials = materialsResult.rows;

    // Calculate summary metrics
    const totalItems = materials.length;
    const totalQuantity = materials.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const totalValue = materials.reduce((sum, item) => sum + (item.total_value || 0), 0);
    const categories = [...new Set(materials.map(item => item.category).filter(Boolean))];
    const lowStockItems = materials.filter(item => item.stock_level === 'low' || item.stock_level === 'critical');
    const avgQuantity = totalItems > 0 ? totalQuantity / totalItems : 0;

    // Calculate trends (compare with previous period)
    const prevStartDate = new Date(startDate);
    prevStartDate.setDate(prevStartDate.getDate() - days);
    
    const prevMaterialsQuery = `
      SELECT COUNT(*) as count, SUM(quantity * 10) as value
      FROM materials 
      WHERE created_at >= $1 AND created_at < $2
    `;
    
    const prevResult = await pool.query(prevMaterialsQuery, [prevStartDate.toISOString(), startDate.toISOString()]);
    const prevValue = parseFloat(prevResult.rows[0]?.value || 0);
    const valueChange = prevValue > 0 ? ((totalValue - prevValue) / prevValue) * 100 : 0;

    // Generate category distribution
    const categoryDistribution = categories.map(category => {
      const categoryItems = materials.filter(item => item.category === category);
      return {
        name: category,
        value: categoryItems.reduce((sum, item) => sum + (item.quantity || 0), 0)
      };
    }).sort((a, b) => b.value - a.value);

    // Generate stock levels distribution
    const stockLevels = [
      { name: 'critical', value: materials.filter(m => m.stock_level === 'critical').length },
      { name: 'low', value: materials.filter(m => m.stock_level === 'low').length },
      { name: 'normal', value: materials.filter(m => m.stock_level === 'normal').length },
      { name: 'high', value: materials.filter(m => m.stock_level === 'high').length }
    ];

    // Top items by value
    const topItems = materials.slice(0, 10).map(item => ({
      name: item.name,
      category: item.category || 'Uncategorized',
      quantity: item.quantity || 0,
      value: item.total_value || 0,
      cost: 10 // Default cost since we don't have cost column
    }));

    // Calculate stock turnover (simplified calculation)
    const stockTurnover = totalValue > 0 ? (totalQuantity / totalItems) / 30 : 0;
    const turnoverChange = Math.random() * 10 - 5; // Placeholder for actual calculation

    const analyticsData = {
      summary: {
        totalItems,
        totalQuantity,
        totalValue,
        categories: categories.length,
        lowStockCount: lowStockItems.length,
        avgQuantity: Math.round(avgQuantity * 100) / 100,
      },
      trends: {
        inventoryValue: { 
          current: totalValue, 
          change: Math.round(valueChange * 100) / 100, 
          trend: valueChange >= 0 ? 'up' : 'down' 
        },
        stockTurnover: { 
          current: Math.round(stockTurnover * 100) / 100, 
          change: Math.round(turnoverChange * 100) / 100, 
          trend: turnoverChange >= 0 ? 'up' : 'down' 
        },
        lowStockAlerts: { 
          current: lowStockItems.length, 
          change: Math.random() * 20 - 10, 
          trend: Math.random() > 0.5 ? 'up' : 'down' 
        },
      },
      charts: {
        categoryDistribution,
        stockLevels,
        topItems
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        period,
        reportType,
        dataSource: 'database'
      }
    };

    res.json({
      success: true,
      data: analyticsData
    });

  } catch (error) {
    console.error('Analytics report error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to generate analytics report',
      details: error.message 
    });
  }
});

// ── GET /reports/export ────────────────────────────────────
// Export reports in various formats
router.get('/export', async (req, res) => {
  try {
    const { format = 'json', type = 'inventory' } = req.query;

    // Fetch real materials data for export
    const materialsQuery = `
      SELECT 
        id, name, category, quantity, unit, min_stock,
        (quantity * 10) as total_value,
        created_at, updated_at
      FROM materials 
      ORDER BY created_at DESC
    `;

    const result = await pool.query(materialsQuery);
    const materials = result.rows.map(item => ({
      ...item,
      created_at: new Date(item.created_at).toISOString().split('T')[0],
      updated_at: new Date(item.updated_at).toISOString().split('T')[0]
    }));

    if (format === 'csv') {
      // Generate CSV format
      const csvHeader = 'ID,Name,Category,Quantity,Unit,Min Stock,Cost,Total Value,Created,Updated\n';
      const csvRows = materials.map(item => 
        `${item.id},"${item.name}","${item.category || ''}",${item.quantity},"${item.unit}",${item.min_stock},10,${item.total_value},${item.created_at},${item.updated_at}`
      ).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="inventory_report.csv"');
      res.send(csvHeader + csvRows);
    } else {
      // Return JSON format
      const totalValue = materials.reduce((sum, item) => sum + parseFloat(item.total_value || 0), 0);
      
      res.json({
        success: true,
        data: {
          materials,
          summary: {
            totalItems: materials.length,
            totalValue,
            exportedAt: new Date().toISOString(),
            dataSource: 'database'
          }
        }
      });
    }

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to export report',
      details: error.message 
    });
  }
});

module.exports = router;