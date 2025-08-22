const PDFDocument = require('pdfkit');
const fs = require('fs').promises;
const path = require('path');

/**
 * PDF Generator Service for Contingencia Work Orders
 * Handles PDF creation with configurable styling and templates
 */
class PDFGenerator {
  constructor() {
    this.config = {
      // Theme colors
      primaryColor: '#274C77',
      backgroundColor: '#f3f7fd',
      textColor: '#333333',
      lightGray: '#666666',
      borderColor: '#e0e0e0',
      
      // Layout settings
      margin: 50,
      pageSize: 'A4',
      
      // Photo settings
      photoWidth: 130,
      photoHeight: 100,
      photosPerRow: 4,
      
      // Font sizes
      titleSize: 24,
      headerSize: 16,
      subHeaderSize: 14,
      bodySize: 10,
      smallSize: 9,
      tinySize: 8,
      labelSize: 7
    };
  }

  /**
   * Generate PDF for a work order
   * @param {Object} aviso - Work order data
   * @param {Array} fotos - Photos array
   * @param {string} outputPath - Output file path
   * @returns {Promise<string>} - File path of generated PDF
   */
  async generateAvisoPDF(aviso, fotos, outputPath) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('=== Iniciando generación de PDF ===');
        console.log('Aviso recibido:', aviso?.aviso, aviso?.id);
        console.log('Fotos recibidas:', fotos?.length);
        console.log('Output path:', outputPath);
        
        const doc = new PDFDocument({ 
          margin: this.config.margin,
          size: this.config.pageSize
        });
        
        const stream = require('fs').createWriteStream(outputPath);
        stream.on('error', reject);
        doc.pipe(stream);

        console.log('Agregando header...');
        let currentY = this._addHeader(doc);
        console.log('Header agregado, currentY:', currentY);
        
        console.log('Agregando información general...');
        currentY = this._addGeneralInfo(doc, aviso, currentY);
        console.log('Info general agregada, currentY:', currentY);
        
        console.log('Agregando detalles del trabajo...');
        currentY = this._addWorkDetails(doc, aviso, currentY);
        console.log('Detalles agregados, currentY:', currentY);
        
        console.log('Agregando evidencia fotográfica...');
        currentY = await this._addPhotoEvidence(doc, aviso, fotos, currentY);
        console.log('Fotos agregadas, currentY:', currentY);
        
        console.log('Agregando footer...');
        this._addFooter(doc, aviso);
        console.log('Footer agregado');

        doc.end();
        
        stream.on('finish', () => resolve(outputPath));
        stream.on('error', reject);
        
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Add PDF header with title and branding
   */
  _addHeader(doc) {
    // Header background
    doc.rect(0, 0, doc.page.width, 80).fill(this.config.primaryColor);
    
    // Title
    doc.fontSize(this.config.titleSize)
       .fillColor('white')
       .text('REPORTE DE AVISO DE TRABAJO', this.config.margin, 25, {
         align: 'center'
       });
    
    // Subtitle
    doc.fontSize(12)
       .text('Sistema de Gestión Contingencia - Marpaldi', this.config.margin, 50, {
         align: 'center'
       });

    return 100; // Return next Y position
  }

  /**
   * Add general information section
   */
  _addGeneralInfo(doc, aviso, startY) {
    let currentY = startY;
    
    // Section title
    doc.fillColor(this.config.primaryColor)
       .fontSize(this.config.headerSize)
       .text('Información General', this.config.margin, currentY);
    currentY += 25;

    // Prepare data for table
    const headers = ['Campo', 'Valor'];
    const rows = [
      ['Número de Aviso', aviso.aviso],
      ['Estado', (aviso.estado || 'pendiente').toUpperCase()],
      ['Fecha de Inicio', new Date(aviso.fecha_inicio).toLocaleString('es-CL')],
      ['Hora de Término', aviso.hora_termino],
      ['Despachador', aviso.despachador],
      ['Técnico', aviso.tecnico],
      ['Ayudante', aviso.ayudante]
    ];

    // Add optional fields
    if (aviso.atendido_por) {
      rows.push(['Atendido por', aviso.atendido_por]);
    }
    if (aviso.direccion) {
      rows.push(['Dirección', aviso.direccion]);
    }
    if (aviso.latitud && aviso.longitud) {
      rows.push(['Coordenadas GPS', `${aviso.latitud}, ${aviso.longitud}`]);
    }

    currentY = this._createTable(doc, headers, rows, currentY);
    return currentY + 20;
  }

  /**
   * Add work details section
   */
  _addWorkDetails(doc, aviso, startY) {
    let currentY = startY;
    
    // Section title
    doc.fillColor(this.config.primaryColor)
       .fontSize(this.config.headerSize)
       .text('Trabajo Realizado', this.config.margin, currentY);
    currentY += 25;

    const headers = ['Descripción', 'Detalle'];
    const rows = [
      ['Materiales utilizados', aviso.materiales || 'No especificado'],
      ['Descripción del trabajo', aviso.trabajo || 'No especificado']
    ];

    currentY = this._createTable(doc, headers, rows, currentY);
    return currentY + 20;
  }

  /**
   * Add photo evidence section
   */
  async _addPhotoEvidence(doc, aviso, fotos, startY) {
    let currentY = startY;

    // Section title
    doc.fillColor(this.config.primaryColor)
       .fontSize(this.config.headerSize)
       .text('Evidencia Fotográfica', this.config.margin, currentY);
    currentY += 25;

    if (fotos.length === 0) {
      doc.fillColor(this.config.lightGray)
         .fontSize(12)
         .text('Sin evidencia fotográfica adjunta', this.config.margin, currentY);
      return currentY + 30;
    }

    // Group photos by type
    const fotosPorTipo = this._groupPhotosByType(fotos);
    
    // Create summary table
    currentY = this._createPhotoSummaryTable(doc, fotosPorTipo, currentY);
    currentY += 30;

    // Add photos
    currentY = await this._addPhotoGallery(doc, aviso, fotosPorTipo, currentY);
    
    return currentY + 35;
  }

  /**
   * Group photos by type
   */
  _groupPhotosByType(fotos) {
    const grouped = {};
    fotos.forEach(foto => {
      if (!grouped[foto.tipo]) {
        grouped[foto.tipo] = [];
      }
      grouped[foto.tipo].push(foto);
    });
    return grouped;
  }

  /**
   * Create photo summary table
   */
  _createPhotoSummaryTable(doc, fotosPorTipo, startY) {
    const headers = ['Tipo', 'Cantidad', 'Tamaño Total (KB)'];
    const rows = Object.entries(fotosPorTipo).map(([tipo, fotosArray]) => {
      const tipoLabel = this._getPhotoTypeLabel(tipo);
      const totalSize = fotosArray.reduce((sum, foto) => sum + foto.tamaño_bytes, 0);
      
      return [
        tipoLabel,
        fotosArray.length.toString(),
        (totalSize / 1024).toFixed(1)
      ];
    });

    return this._createTable(doc, headers, rows, startY);
  }

  /**
   * Add photo gallery
   */
  async _addPhotoGallery(doc, aviso, fotosPorTipo, startY) {
    // Photos section title
    doc.fillColor(this.config.primaryColor)
       .fontSize(this.config.subHeaderSize)
       .text('Fotografías', this.config.margin, startY);
    
    let currentY = startY + 30;
    let photoCount = 0;
    
    // Calculate spacing for 4 photos per row
    const pageWidth = doc.page.width - (this.config.margin * 2);
    const totalPhotoWidth = this.config.photosPerRow * this.config.photoWidth;
    const totalSpacing = pageWidth - totalPhotoWidth;
    const spaceBetweenPhotos = totalSpacing / (this.config.photosPerRow - 1);
    
    console.log(`Distribución de fotos: ancho página=${pageWidth}, espacio entre fotos=${spaceBetweenPhotos}`);

    for (const [tipo, fotosArray] of Object.entries(fotosPorTipo)) {
      const tipoLabel = this._getPhotoTypeLabel(tipo);

      for (const foto of fotosArray) {
        // Calculate position for current photo
        const rowIndex = Math.floor(photoCount / this.config.photosPerRow);
        const colIndex = photoCount % this.config.photosPerRow;
        
        const photoY = currentY + (rowIndex * (this.config.photoHeight + 60));
        const photoX = this.config.margin + (colIndex * (this.config.photoWidth + spaceBetweenPhotos));
        
        // Check if we need a new page
        if (photoY + this.config.photoHeight + 60 > doc.page.height - 50) {
          doc.addPage();
          // Reset positions for new page
          const newRowIndex = Math.floor((photoCount % (this.config.photosPerRow * 2)) / this.config.photosPerRow);
          const newPhotoY = 50 + (newRowIndex * (this.config.photoHeight + 60));
          await this._addPhotoFrame(doc, aviso, tipo, foto, photoX, newPhotoY, tipoLabel);
        } else {
          // Add photo frame and image
          await this._addPhotoFrame(doc, aviso, tipo, foto, photoX, photoY, tipoLabel);
        }

        photoCount++;
      }
    }

    // Calculate final Y position
    const totalRows = Math.ceil(photoCount / this.config.photosPerRow);
    const finalY = currentY + (totalRows * (this.config.photoHeight + 60));
    
    return finalY;
  }

  /**
   * Add individual photo frame
   */
  async _addPhotoFrame(doc, aviso, tipo, foto, x, y, tipoLabel) {
    const photoPath = path.join(__dirname, '../uploads/avisos', aviso.id.toString(), tipo, foto.archivo);
    console.log(`Intentando cargar foto: ${photoPath}`);
    
    // Photo frame with border
    doc.rect(x, y, this.config.photoWidth, this.config.photoHeight)
       .strokeColor('#cccccc')
       .lineWidth(1)
       .stroke();
    
    // Try to add image
    const imageAdded = await this._addPhotoImage(doc, photoPath, x, y);
    
    if (!imageAdded) {
      console.log(`No se pudo cargar la imagen: ${photoPath}`);
      // Background for placeholder
      doc.rect(x + 1, y + 1, this.config.photoWidth - 2, this.config.photoHeight - 2)
         .fillColor('#f5f5f5')
         .fill();
      
      // Placeholder text
      doc.fillColor('#999999')
         .fontSize(this.config.tinySize)
         .text('Imagen no disponible', x + 5, y + this.config.photoHeight/2, {
           width: this.config.photoWidth - 10,
           align: 'center'
         });
    } else {
      console.log(`Imagen cargada exitosamente: ${photoPath}`);
    }

    // Photo labels with better spacing
    doc.fillColor(this.config.primaryColor)
       .fontSize(this.config.tinySize)
       .text(tipoLabel, x, y + this.config.photoHeight + 8, {
         width: this.config.photoWidth,
         align: 'center'
       });
    
    doc.fillColor(this.config.lightGray)
       .fontSize(this.config.labelSize)
       .text(foto.archivo_original, x, y + this.config.photoHeight + 20, {
         width: this.config.photoWidth,
         align: 'center'
       });
  }

  /**
   * Add photo image to PDF
   */
  async _addPhotoImage(doc, photoPath, x, y) {
    try {
      const fs = require('fs');
      const exists = fs.existsSync(photoPath);
      if (exists) {
        const imageOptions = {
          fit: [this.config.photoWidth - 4, this.config.photoHeight - 20],
          align: 'center',
          valign: 'center'
        };
        doc.image(photoPath, x + 2, y + 2, imageOptions);
        return true;
      }
    } catch (error) {
      console.log(`Error cargando imagen: ${error.message}`);
    }
    return false;
  }

  /**
   * Get localized photo type label
   */
  _getPhotoTypeLabel(tipo) {
    const labels = {
      'fachada': 'Fachada',
      'trabajo': 'Trabajo',
      'poste': 'Poste',
      'otras': 'Otras'
    };
    return labels[tipo] || tipo;
  }

  /**
   * Create formatted table
   */
  _createTable(doc, headers, rows, startY) {
    const tableTop = startY;
    const tableLeft = this.config.margin;
    const columnWidth = (doc.page.width - (this.config.margin * 2)) / headers.length;
    
    // Table headers
    doc.fontSize(this.config.bodySize).fillColor(this.config.primaryColor);
    headers.forEach((header, i) => {
      doc.rect(tableLeft + i * columnWidth, tableTop, columnWidth, 25)
         .fill(this.config.backgroundColor)
         .stroke(this.config.primaryColor);
      doc.fillColor(this.config.primaryColor)
         .text(header, tableLeft + i * columnWidth + 5, tableTop + 8, {
           width: columnWidth - 10,
           align: 'left'
         });
    });
    
    // Table rows
    let currentY = tableTop + 25;
    rows.forEach((row, rowIndex) => {
      const rowHeight = 20;
      const fillColor = rowIndex % 2 === 0 ? '#ffffff' : '#f8f9fa';
      
      row.forEach((cell, i) => {
        // Draw cell background
        doc.rect(tableLeft + i * columnWidth, currentY, columnWidth, rowHeight)
           .fillColor(fillColor)
           .fill()
           .stroke(this.config.borderColor);
        
        // Draw cell text
        doc.fillColor(this.config.textColor)
           .fontSize(this.config.smallSize)
           .text(String(cell || ''), tableLeft + i * columnWidth + 5, currentY + 5, {
             width: columnWidth - 10,
             align: 'left'
           });
      });
      currentY += rowHeight;
    });
    
    return currentY + 10;
  }

  /**
   * Add PDF footer
   */
  _addFooter(doc, aviso) {
    const footerY = doc.page.height - 60;
    
    // Check if we need to add a new page for footer
    if (doc.y > footerY - 20) {
      doc.addPage();
    }
    
    // Footer background
    doc.rect(0, footerY, doc.page.width, 60).fill('#f8f9fa');
    
    // Footer text
    doc.fillColor(this.config.lightGray)
       .fontSize(this.config.smallSize)
       .text(`Generado el: ${new Date().toLocaleString('es-CL')}`, this.config.margin, footerY + 15)
       .text(`Aviso creado: ${new Date(aviso.created_at).toLocaleString('es-CL')}`, this.config.margin, footerY + 30)
       .text('Sistema Contingencia - www.marpaldi.cl/contingencia', this.config.margin, footerY + 45);
  }

  /**
   * Generate filename for PDF
   */
  generateFilename(aviso, prefix = 'aviso') {
    const sanitizedAviso = aviso.aviso.replace(/[^a-zA-Z0-9]/g, '_');
    return `${prefix}_${sanitizedAviso}.pdf`;
  }

  /**
   * Ensure temp directory exists
   */
  async ensureTempDirectory() {
    const tempDir = path.join(__dirname, '../uploads/temp');
    await fs.mkdir(tempDir, { recursive: true });
    return tempDir;
  }
}

module.exports = PDFGenerator;