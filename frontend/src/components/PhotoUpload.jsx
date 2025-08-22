import React, { useState } from "react";
import { Button, Typography, Box, CircularProgress, LinearProgress } from "@mui/material";
import exifr from "exifr";
import { compressMultipleImages, getFileInfo } from "../utils/imageCompression";
import { FileList } from "./FileList";

export const PhotoUpload = ({ 
  title, 
  required = false, 
  files, 
  onUpload, 
  onRemove,
  multiple = true 
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);

  const extractGpsFromFile = async (file) => {
    try {
      const options = {
        gps: true,
        mergeOutput: false,
        sanitize: true,
        reviveValues: false,
        translateKeys: false,
        translateValues: false,
        parseSubfieldArrays: false
      };
      
      const gps = await exifr.gps(file, options);
      
      if (gps && typeof gps.latitude === 'number' && typeof gps.longitude === 'number') {
        const lat = parseFloat(gps.latitude.toFixed(8));
        const lng = parseFloat(gps.longitude.toFixed(8));
        
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          console.log(`GPS extraído: ${lat}, ${lng}`);
          return { latitud: lat, longitud: lng };
        }
      }
      return null;
    } catch (error) {
      console.warn(`Error extrayendo GPS de ${file.name}:`, error.message);
      return null;
    }
  };

  const handleFileSelection = async (event) => {
    const selectedFiles = Array.from(event.target.files);
    
    if (selectedFiles.length === 0) return;

    setIsProcessing(true);
    setCompressionProgress(0);

    try {
      console.log(`Procesando ${selectedFiles.length} archivos...`);
      
      // Mostrar información de archivos originales
      selectedFiles.forEach(file => {
        const info = getFileInfo(file);
        console.log(`Archivo original: ${info.name} - ${info.sizeInMB}MB - Necesita compresión: ${info.needsCompression}`);
      });

      // PASO 1: Extraer GPS de archivos originales ANTES de comprimir
      const gpsDataArray = await Promise.all(
        selectedFiles.map(file => extractGpsFromFile(file))
      );

      // PASO 2: Comprimir imágenes con progreso
      const compressedFiles = await compressMultipleImages(
        selectedFiles, 
        (progress) => setCompressionProgress(progress)
      );

      // PASO 3: Crear objetos de archivo incluyendo GPS extraído del original
      const fileObjects = compressedFiles.map((file, index) => ({
        file: file,
        name: file.name,
        originalName: selectedFiles[index].name,
        size: file.size,
        preview: URL.createObjectURL(file),
        compressed: file.size < selectedFiles[index].size,
        gpsData: gpsDataArray[index] // GPS del archivo original
      }));

      // Llamar al callback del componente padre
      onUpload({ target: { files: fileObjects } });

    } catch (error) {
      console.error('Error durante el procesamiento:', error);
      
      // Si falla el procesamiento, usar archivos originales
      const fileObjects = selectedFiles.map(file => ({
        file: file,
        name: file.name,
        originalName: file.name,
        size: file.size,
        preview: URL.createObjectURL(file),
        compressed: false,
        gpsData: null
      }));

      onUpload({ target: { files: fileObjects } });
    } finally {
      setIsProcessing(false);
      setCompressionProgress(0);
      // Limpiar el input para permitir re-selección del mismo archivo
      event.target.value = '';
    }
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography sx={{ fontWeight: 600, mb: 1 }}>
        {title} {required && "(obligatoria)"}
      </Typography>
      
      <Button 
        variant="outlined" 
        component="label" 
        disabled={isProcessing}
        startIcon={isProcessing ? <CircularProgress size={16} /> : null}
      >
        {isProcessing ? 'Comprimiendo...' : title}
        <input 
          hidden 
          type="file" 
          accept="image/*" 
          multiple={multiple}
          onChange={handleFileSelection} 
        />
      </Button>

      {isProcessing && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Optimizando imágenes para carga rápida...
          </Typography>
          <LinearProgress 
            variant="determinate" 
            value={compressionProgress} 
            sx={{ mt: 1 }}
          />
        </Box>
      )}

      <FileList items={files} onRemove={onRemove} />
    </Box>
  );
};