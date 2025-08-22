const PDFGenerator = require('../utils/pdfGenerator');
const path = require('path');
const fs = require('fs').promises;

/**
 * PDF Service for handling different types of PDF exports
 * Provides high-level interface for PDF generation
 */
class PDFService {
  constructor() {
    this.generator = new PDFGenerator();
  }

  /**
   * Generate PDF for a single work order
   * @param {Object} aviso - Work order data
   * @param {Array} fotos - Photos array
   * @returns {Promise<{filePath: string, fileName: string}>}
   */
  async generateAvisoReport(aviso, fotos = []) {
    try {
      // Validate input
      this._validateAvisoData(aviso);
      
      // Prepare file paths
      const tempDir = await this.generator.ensureTempDirectory();
      const fileName = this.generator.generateFilename(aviso);
      const filePath = path.join(tempDir, fileName);
      
      // Generate PDF
      await this.generator.generateAvisoPDF(aviso, fotos, filePath);
      
      return {
        filePath,
        fileName,
        success: true
      };
      
    } catch (error) {
      throw new Error(`Error generating PDF report: ${error.message}`);
    }
  }

  /**
   * Generate bulk PDF for multiple work orders
   * @param {Array} avisos - Array of work orders
   * @returns {Promise<{filePath: string, fileName: string}>}
   */
  async generateBulkReport(avisos) {
    try {
      // Validate input
      if (!Array.isArray(avisos) || avisos.length === 0) {
        throw new Error('Se requiere un array de avisos válido');
      }

      // Prepare file paths
      const tempDir = await this.generator.ensureTempDirectory();
      const fileName = `reporte_avisos_${new Date().toISOString().split('T')[0]}.pdf`;
      const filePath = path.join(tempDir, fileName);
      
      // Generate bulk PDF
      await this._generateBulkPDF(avisos, filePath);
      
      return {
        filePath,
        fileName,
        success: true
      };
      
    } catch (error) {
      throw new Error(`Error generating bulk PDF report: ${error.message}`);
    }
  }

  /**
   * Generate summary report PDF
   * @param {Object} estadisticas - Statistics data
   * @returns {Promise<{filePath: string, fileName: string}>}
   */
  async generateSummaryReport(estadisticas) {
    try {
      // Validate input
      if (!estadisticas || typeof estadisticas !== 'object') {
        throw new Error('Se requieren datos de estadísticas válidos');
      }

      // Prepare file paths
      const tempDir = await this.generator.ensureTempDirectory();
      const fileName = `resumen_contingencia_${new Date().toISOString().split('T')[0]}.pdf`;
      const filePath = path.join(tempDir, fileName);
      
      // Generate summary PDF
      await this._generateSummaryPDF(estadisticas, filePath);
      
      return {
        filePath,
        fileName,
        success: true
      };
      
    } catch (error) {
      throw new Error(`Error generating summary PDF report: ${error.message}`);
    }
  }

  /**
   * Clean up temporary PDF files
   * @param {string} filePath - Path to file to clean up
   */
  async cleanupTempFile(filePath) {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.warn(`No se pudo limpiar archivo temporal: ${error.message}`);
    }
  }

  /**
   * Validate work order data
   * @private
   */
  _validateAvisoData(aviso) {
    if (!aviso || typeof aviso !== 'object') {
      throw new Error('Datos de aviso inválidos');
    }

    const requiredFields = ['id', 'aviso', 'fecha_inicio', 'tecnico', 'materiales', 'trabajo'];
    const missingFields = requiredFields.filter(field => !aviso[field]);
    
    if (missingFields.length > 0) {
      throw new Error(`Faltan campos requeridos: ${missingFields.join(', ')}`);
    }
  }

  /**
   * Generate bulk PDF with multiple work orders
   * @private
   */
  async _generateBulkPDF(avisos, outputPath) {
    return new Promise((resolve, reject) => {
      try {
        const PDFDocument = require('pdfkit');
        const doc = new PDFDocument({ 
          margin: 50,
          size: 'A4'
        });
        
        const stream = require('fs').createWriteStream(outputPath);
        doc.pipe(stream);

        // Add title page
        this._addBulkReportHeader(doc, avisos.length);
        
        // Add each work order
        avisos.forEach((aviso, index) => {
          if (index > 0) {
            doc.addPage();
          }
          this._addBulkReportAviso(doc, aviso, index + 1);
        });

        // Add summary page
        doc.addPage();
        this._addBulkReportSummary(doc, avisos);

        doc.end();
        
        stream.on('finish', () => resolve(outputPath));
        stream.on('error', reject);
        
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Add header for bulk report
   * @private
   */
  _addBulkReportHeader(doc, totalAvisos) {
    // Header background
    doc.rect(0, 0, doc.page.width, 100).fill('#274C77');
    
    // Title
    doc.fontSize(24).fillColor('white')
       .text('REPORTE MÚLTIPLE DE AVISOS', 50, 25, { align: 'center' });
    
    doc.fontSize(14)
       .text(`Total de avisos: ${totalAvisos}`, 50, 55, { align: 'center' });
    
    doc.fontSize(12)
       .text(`Generado el: ${new Date().toLocaleString('es-CL')}`, 50, 75, { align: 'center' });
  }

  /**
   * Add individual work order to bulk report
   * @private
   */
  _addBulkReportAviso(doc, aviso, number) {
    let currentY = 120;
    
    // Aviso header
    doc.fillColor('#274C77').fontSize(16)
       .text(`${number}. Aviso ${aviso.aviso}`, 50, currentY);
    currentY += 30;

    // Basic info table
    const infoData = [
      ['Estado', (aviso.estado || 'pendiente').toUpperCase()],
      ['Fecha', new Date(aviso.fecha_inicio).toLocaleDateString('es-CL')],
      ['Técnico', aviso.tecnico],
      ['Ayudante', aviso.ayudante],
      ['Trabajo', aviso.trabajo.substring(0, 100) + (aviso.trabajo.length > 100 ? '...' : '')]
    ];

    infoData.forEach(([label, value]) => {
      doc.fillColor('#333333').fontSize(10)
         .text(`${label}:`, 50, currentY, { continued: true })
         .fillColor('#666666')
         .text(` ${value}`, { align: 'left' });
      currentY += 18;
    });
  }

  /**
   * Add summary to bulk report
   * @private
   */
  _addBulkReportSummary(doc, avisos) {
    let currentY = 50;
    
    // Summary title
    doc.fillColor('#274C77').fontSize(18)
       .text('Resumen del Reporte', 50, currentY);
    currentY += 40;

    // Calculate statistics
    const stats = this._calculateBulkStats(avisos);
    
    // Add statistics
    Object.entries(stats).forEach(([key, value]) => {
      doc.fillColor('#333333').fontSize(12)
         .text(`${key}: ${value}`, 50, currentY);
      currentY += 20;
    });
  }

  /**
   * Calculate statistics for bulk report
   * @private
   */
  _calculateBulkStats(avisos) {
    const stats = {
      'Total de avisos': avisos.length,
      'Avisos completados': avisos.filter(a => a.estado === 'completado').length,
      'Avisos pendientes': avisos.filter(a => a.estado === 'pendiente').length,
      'Técnicos únicos': [...new Set(avisos.map(a => a.tecnico))].length,
      'Avisos con GPS': avisos.filter(a => a.latitud && a.longitud).length
    };
    
    // Calculate date range
    const fechas = avisos.map(a => new Date(a.fecha_inicio)).sort();
    if (fechas.length > 0) {
      stats['Período'] = `${fechas[0].toLocaleDateString('es-CL')} - ${fechas[fechas.length - 1].toLocaleDateString('es-CL')}`;
    }
    
    return stats;
  }

  /**
   * Generate summary PDF with statistics
   * @private
   */
  async _generateSummaryPDF(estadisticas, outputPath) {
    return new Promise((resolve, reject) => {
      try {
        const PDFDocument = require('pdfkit');
        const doc = new PDFDocument({ 
          margin: 50,
          size: 'A4'
        });
        
        const stream = require('fs').createWriteStream(outputPath);
        doc.pipe(stream);

        // Add summary content
        this._addSummaryContent(doc, estadisticas);
        
        doc.end();
        
        stream.on('finish', () => resolve(outputPath));
        stream.on('error', reject);
        
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Add content to summary PDF
   * @private
   */
  _addSummaryContent(doc, estadisticas) {
    // Header
    doc.rect(0, 0, doc.page.width, 80).fill('#274C77');
    doc.fontSize(20).fillColor('white')
       .text('RESUMEN ESTADÍSTICO CONTINGENCIA', 50, 25, { align: 'center' });
    
    let currentY = 100;
    
    // General stats
    if (estadisticas.resumen) {
      doc.fillColor('#274C77').fontSize(16)
         .text('Resumen General', 50, currentY);
      currentY += 30;
      
      Object.entries(estadisticas.resumen).forEach(([key, value]) => {
        doc.fillColor('#333333').fontSize(12)
           .text(`${key.replace(/_/g, ' ')}: ${value}`, 50, currentY);
        currentY += 20;
      });
      currentY += 20;
    }
    
    // States distribution
    if (estadisticas.avisos_por_estado) {
      doc.fillColor('#274C77').fontSize(16)
         .text('Distribución por Estado', 50, currentY);
      currentY += 30;
      
      estadisticas.avisos_por_estado.forEach(item => {
        doc.fillColor('#333333').fontSize(12)
           .text(`${item.estado}: ${item.count} avisos`, 50, currentY);
        currentY += 18;
      });
    }
  }
}

module.exports = PDFService;