// ─────────────────────────────────────────────────────────
// Advanced Reports Component  (components/AdvancedReports.jsx)
// ─────────────────────────────────────────────────────────
// Enterprise-grade reporting with charts, analytics, and exports
// ─────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import {
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaDownload,
  FaCalendarAlt,
  FaFilter,
  FaArrowUp,
  FaArrowDown,
  FaFileExcel,
  FaFilePdf,
  FaEye,
  FaSyncAlt,
} from 'react-icons/fa';
import { getAnalyticsReport, exportReport } from '../services/api';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

function AdvancedReports({ materials = [] }) {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [selectedReport, setSelectedReport] = useState('inventory');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Auto-refresh interval (every 30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      if (reportData) {
        fetchReportData();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [reportData, selectedPeriod, selectedReport]);

  // Generate analytics data from API
  useEffect(() => {
    fetchReportData();
  }, [materials, selectedPeriod, selectedReport]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const response = await getAnalyticsReport({ 
        period: selectedPeriod, 
        reportType: selectedReport 
      });
      setReportData(response.data.data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch report data:', error);
      // Fallback to generated data from materials prop if API fails
      const fallbackData = generateReportData(materials, selectedPeriod, selectedReport);
      setReportData(fallbackData);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  const generateReportData = (materials, period, reportType) => {
    const totalValue = materials.reduce((sum, item) => sum + (item.quantity * (item.cost || 10)), 0);
    const lowStockItems = materials.filter(item => item.quantity <= item.min_stock);
    
    return {
      summary: {
        totalItems: materials.length,
        totalValue: totalValue,
        lowStockCount: lowStockItems.length,
        categories: [...new Set(materials.map(item => item.category))].length,
      },
      trends: {
        inventoryValue: { current: totalValue, change: 12.5, trend: 'up' },
        stockTurnover: { current: 2.3, change: -5.2, trend: 'down' },
        lowStockAlerts: { current: lowStockItems.length, change: 8.1, trend: 'up' },
      },
      charts: {
        categoryDistribution: generateCategoryData(materials),
        stockLevels: generateStockLevelData(materials),
        valueAnalysis: generateValueAnalysis(materials),
      }
    };
  };

  const generateCategoryData = (materials) => {
    const categories = {};
    materials.forEach(item => {
      categories[item.category] = (categories[item.category] || 0) + item.quantity;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  const generateStockLevelData = (materials) => {
    const levels = { critical: 0, low: 0, normal: 0, high: 0 };
    materials.forEach(item => {
      const ratio = item.quantity / item.min_stock;
      if (ratio <= 0.5) levels.critical++;
      else if (ratio <= 1) levels.low++;
      else if (ratio <= 3) levels.normal++;
      else levels.high++;
    });
    return Object.entries(levels).map(([name, value]) => ({ name, value }));
  };

  const generateValueAnalysis = (materials) => {
    return materials.map(item => ({
      name: item.name,
      value: item.quantity * (item.cost || 10),
      quantity: item.quantity,
      category: item.category,
    })).sort((a, b) => b.value - a.value).slice(0, 10);
  };

  const reportTypes = [
    { id: 'inventory', name: 'Inventory Analysis', icon: <FaChartBar /> },
    { id: 'financial', name: 'Financial Report', icon: <FaChartLine /> },
    { id: 'operational', name: 'Operational Metrics', icon: <FaChartPie /> },
    { id: 'compliance', name: 'Compliance Report', icon: <FaFileExcel /> },
  ];

  const periods = [
    { id: '7d', name: 'Last 7 Days' },
    { id: '30d', name: 'Last 30 Days' },
    { id: '90d', name: 'Last 3 Months' },
    { id: '1y', name: 'Last Year' },
  ];

  const handleExportReport = async (format) => {
    try {
      if (format === 'pdf') {
        generatePDFReport();
        return;
      }

      const response = await exportReport({ 
        format, 
        type: selectedReport,
        period: selectedPeriod 
      });
      
      if (format === 'csv') {
        // Handle CSV download
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory_report_${selectedReport}_${selectedPeriod}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        console.log('Export data:', response.data);
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };

  const generatePDFReport = () => {
    try {
      if (!reportData) {
        alert('No report data available. Please generate a report first.');
        return;
      }

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      let yPos = 30;

      // Header
      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text('Inventory Analytics Report', margin, yPos);
      yPos += 20;
      
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Report Type: ${selectedReport.charAt(0).toUpperCase() + selectedReport.slice(1)}`, margin, yPos);
      yPos += 10;
      doc.text(`Period: ${periods.find(p => p.id === selectedPeriod)?.name || selectedPeriod}`, margin, yPos);
      yPos += 10;
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, yPos);
      yPos += 20;

      // Summary Section
      doc.setFontSize(16);
      doc.setTextColor(40, 40, 40);
      doc.text('Executive Summary', margin, yPos);
      yPos += 15;
      
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      
      const summaryItems = [
        `Total Inventory Value: $${(reportData.summary?.totalValue || 0).toLocaleString()}`,
        `Total Items: ${reportData.summary?.totalItems || 0}`,
        `Active Categories: ${reportData.summary?.categories || 0}`,
        `Low Stock Items: ${reportData.summary?.lowStockCount || 0}`,
        `Stock Turnover Rate: ${reportData.trends?.stockTurnover?.current || 0}x`,
      ];

      summaryItems.forEach(item => {
        doc.text(item, margin, yPos);
        yPos += 8;
      });

      yPos += 10;

      // Category Distribution
      doc.setFontSize(16);
      doc.setTextColor(40, 40, 40);
      doc.text('Category Distribution', margin, yPos);
      yPos += 15;

      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);

      (reportData.charts?.categoryDistribution || []).forEach((item, index) => {
        const percentage = ((item.value / (reportData.summary?.totalValue || 1)) * 100).toFixed(1);
        doc.text(`${item.name}: ${item.value} units (${percentage}%)`, margin, yPos);
        yPos += 8;
        
        // Check if we need a new page
        if (yPos > 250) {
          doc.addPage();
          yPos = 30;
        }
      });

      yPos += 10;

      // Top Value Items
      if (yPos > 200) {
        doc.addPage();
        yPos = 30;
      }

      doc.setFontSize(16);
      doc.setTextColor(40, 40, 40);
      doc.text('High-Value Items (Top 10)', margin, yPos);
      yPos += 15;

      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);

      (reportData.charts?.valueAnalysis || []).slice(0, 10).forEach((item, index) => {
        const percentage = (((item.value || 0) / (reportData.summary?.totalValue || 1)) * 100).toFixed(1);
        const line = `${index + 1}. ${item.name} (${item.category}) - Qty: ${item.quantity}, Value: $${(item.value || 0).toLocaleString()} (${percentage}%)`;
        
        // Handle long lines by splitting them
        const lines = doc.splitTextToSize(line, pageWidth - 2 * margin);
        lines.forEach(textLine => {
          doc.text(textLine, margin, yPos);
          yPos += 6;
          
          // Check if we need a new page
          if (yPos > 270) {
            doc.addPage();
            yPos = 30;
          }
        });
        yPos += 2;
      });

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          `Page ${i} of ${pageCount} | AI Smart Inventory System | ${new Date().toLocaleDateString()}`,
          pageWidth / 2,
          doc.internal.pageSize.height - 10,
          { align: 'center' }
        );
      }

      // Save the PDF
      doc.save(`inventory_report_${selectedReport}_${selectedPeriod}.pdf`);
      
      // Show success message
      alert('PDF report generated successfully!');
      
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('Failed to generate PDF report. Please try again.');
    }
  };

  const handleGenerateReport = async () => {
    await fetchReportData();
  };

  return (
    <div className="reports-container">
      {/* ── Report Controls ── */}
      <div className="form-section">
        <div className="form-header">
          <h3 className="form-title">Report Configuration</h3>
          <p className="form-description">Generate comprehensive analytics and insights</p>
        </div>
        <div className="form-content">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Report Type</label>
              <select 
                className="form-select"
                value={selectedReport}
                onChange={(e) => setSelectedReport(e.target.value)}
              >
                {reportTypes.map(type => (
                  <option key={type.id} value={type.id}>{type.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Time Period</label>
              <select 
                className="form-select"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                {periods.map(period => (
                  <option key={period.id} value={period.id}>{period.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn-primary" onClick={handleGenerateReport}>
              <FaSyncAlt /> Generate Report
            </button>
            <button className="btn-secondary" onClick={fetchReportData}>
              <FaSyncAlt /> Refresh Data
            </button>
            <button className="btn-secondary" onClick={() => handleExportReport('pdf')}>
              <FaFilePdf /> Export PDF
            </button>
            <button className="btn-secondary" onClick={() => handleExportReport('csv')}>
              <FaFileExcel /> Export Excel
            </button>
          </div>
          {lastUpdated && (
            <div className="last-updated">
              <small>Last updated: {lastUpdated.toLocaleTimeString()}</small>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="loading-spinner" />
          <p>Generating advanced analytics...</p>
        </div>
      ) : reportData ? (
        <>
          {/* ── Key Metrics ── */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon stat-icon--primary">
                <FaChartBar />
              </div>
              <div className="stat-content">
                <p className="stat-label">Total Inventory Value</p>
                <h3 className="stat-value">${(reportData.summary?.totalValue || 0).toLocaleString()}</h3>
                <div className={`stat-trend stat-trend--${reportData.trends?.inventoryValue?.trend || 'neutral'}`}>
                  {(reportData.trends?.inventoryValue?.trend || 'up') === 'up' ? <FaArrowUp /> : <FaArrowDown />}
                  {Math.abs(reportData.trends?.inventoryValue?.change || 0)}% vs last period
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon--success">
                <FaChartLine />
              </div>
              <div className="stat-content">
                <p className="stat-label">Stock Turnover Rate</p>
                <h3 className="stat-value">{reportData.trends?.stockTurnover?.current || 0}x</h3>
                <div className={`stat-trend stat-trend--${reportData.trends?.stockTurnover?.trend || 'neutral'}`}>
                  {(reportData.trends?.stockTurnover?.trend || 'up') === 'up' ? <FaArrowUp /> : <FaArrowDown />}
                  {Math.abs(reportData.trends?.stockTurnover?.change || 0)}% vs last period
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon--warning">
                <FaChartPie />
              </div>
              <div className="stat-content">
                <p className="stat-label">Active Categories</p>
                <h3 className="stat-value">{reportData.summary?.categories || 0}</h3>
                <div className="stat-trend stat-trend--neutral">
                  <FaArrowUp />
                  Across {reportData.summary?.totalItems || 0} items
                </div>
              </div>
            </div>
          </div>

          {/* ── Charts Section ── */}
          <div className="dashboard-grid">
            {/* Category Distribution */}
            <div className="widget">
              <div className="widget-header">
                <div className="widget-title">
                  <FaChartPie className="widget-icon widget-icon--primary" />
                  Category Distribution
                </div>
                <span className="widget-badge">Live Data</span>
              </div>
              <div className="widget-content">
                <div className="chart-placeholder">
                  <div className="chart-mock">
                    {(reportData.charts?.categoryDistribution || []).map((item, index) => {
                      const values = (reportData.charts?.categoryDistribution || []).map(i => i.value);
                      const maxValue = values.length > 0 ? Math.max(...values) : 1;
                      return (
                        <div key={`category-${item.name}-${index}`} className="chart-bar" style={{
                          height: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                          background: `hsl(${index * 60}, 70%, 50%)`
                        }}>
                          <span className="chart-label">{item.name}</span>
                          <span className="chart-value">{item.value}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Stock Level Analysis */}
            <div className="widget">
              <div className="widget-header">
                <div className="widget-title">
                  <FaChartBar className="widget-icon widget-icon--success" />
                  Stock Level Analysis
                </div>
                <span className="widget-badge">Real-time</span>
              </div>
              <div className="widget-content">
                <div className="stock-level-grid">
                  {(reportData.charts?.stockLevels || []).map((level, index) => {
                    const values = (reportData.charts?.stockLevels || []).map(l => l.value);
                    const maxValue = values.length > 0 ? Math.max(...values) : 1;
                    return (
                      <div key={`stock-level-${level.name}-${index}`} className="stock-level-item">
                        <div className="stock-level-info">
                          <span className="stock-level-name">{level.name.charAt(0).toUpperCase() + level.name.slice(1)}</span>
                          <span className="stock-level-count">{level.value} items</span>
                        </div>
                        <div className="stock-level-bar">
                          <div 
                            className={`stock-level-fill stock-level-fill--${level.name}`}
                            style={{ width: `${maxValue > 0 ? (level.value / maxValue) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ── Top Value Items ── */}
          <div className="table-container">
            <div className="table-header">
              <div className="table-title-section">
                <h3 className="table-title">High-Value Items Analysis</h3>
                <p className="table-subtitle">Top 10 items by inventory value</p>
              </div>
              <div className="table-controls">
                <button className="table-filter-btn">
                  <FaEye /> View Details
                </button>
              </div>
            </div>
            <div className="table-wrapper">
              <table className="enterprise-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Item Name</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Total Value</th>
                    <th>% of Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(reportData.charts?.valueAnalysis || []).map((item, index) => (
                    <tr key={`value-analysis-${item.name}-${index}`}>
                      <td className="cell-id">#{index + 1}</td>
                      <td className="cell-name">{item.name}</td>
                      <td>
                        <span className="cell-category">{item.category}</span>
                      </td>
                      <td className="quantity-number">{item.quantity}</td>
                      <td className="cost-amount">${(item.value || 0).toLocaleString()}</td>
                      <td className="cell-id">{(((item.value || 0) / (reportData.summary?.totalValue || 1)) * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="no-data">
          <p>No report data available. Please generate a report first.</p>
        </div>
      )}
    </div>
  );
}

export default AdvancedReports;