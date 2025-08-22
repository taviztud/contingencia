import imageCompression from 'browser-image-compression';

// Configuración por defecto para la compresión
const DEFAULT_COMPRESSION_OPTIONS = {
  maxSizeMB: 1, // Tamaño máximo en MB
  maxWidthOrHeight: 1920, // Resolución máxima
  useWebWorker: true, // Usar web worker para mejor rendimiento
  fileType: 'image/jpeg', // Convertir a JPEG para mejor compresión
  initialQuality: 0.8 // Calidad inicial
};

// Configuración para archivos muy grandes
const LARGE_FILE_OPTIONS = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: 1280,
  useWebWorker: true,
  fileType: 'image/jpeg',
  initialQuality: 0.7
};

/**
 * Obtiene información básica del archivo
 */
export const getFileInfo = (file) => {
  const sizeInMB = file.size / (1024 * 1024);
  const needsCompression = sizeInMB > 1 || file.size > 1024 * 1024; // > 1MB
  
  return {
    name: file.name,
    size: file.size,
    sizeInMB: sizeInMB.toFixed(2),
    needsCompression,
    type: file.type
  };
};

/**
 * Comprime una imagen individual
 */
export const compressImage = async (file, options = {}) => {
  try {
    const fileInfo = getFileInfo(file);
    
    // Si el archivo ya es pequeño, no comprimir
    if (!fileInfo.needsCompression) {
      console.log(`Archivo ${file.name} no necesita compresión (${fileInfo.sizeInMB}MB)`);
      return file;
    }

    // Determinar opciones de compresión basado en el tamaño
    const compressionOptions = fileInfo.size > 5 * 1024 * 1024 // > 5MB
      ? { ...LARGE_FILE_OPTIONS, ...options }
      : { ...DEFAULT_COMPRESSION_OPTIONS, ...options };

    console.log(`Comprimiendo ${file.name} (${fileInfo.sizeInMB}MB)...`);
    
    const compressedFile = await imageCompression(file, compressionOptions);
    
    const compressedInfo = getFileInfo(compressedFile);
    const compressionRatio = ((file.size - compressedFile.size) / file.size * 100).toFixed(1);
    
    console.log(`✅ ${file.name}: ${fileInfo.sizeInMB}MB → ${compressedInfo.sizeInMB}MB (${compressionRatio}% reducción)`);
    
    return compressedFile;
  } catch (error) {
    console.error(`Error comprimiendo ${file.name}:`, error);
    // Si falla la compresión, devolver el archivo original
    return file;
  }
};

/**
 * Comprime múltiples imágenes con progreso
 */
export const compressMultipleImages = async (files, onProgress = null) => {
  const compressedFiles = [];
  const totalFiles = files.length;
  
  console.log(`Iniciando compresión de ${totalFiles} archivo(s)...`);
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    try {
      const compressedFile = await compressImage(file);
      compressedFiles.push(compressedFile);
      
      // Reportar progreso
      const progress = ((i + 1) / totalFiles) * 100;
      if (onProgress) {
        onProgress(progress);
      }
      
    } catch (error) {
      console.error(`Error procesando ${file.name}:`, error);
      // Agregar archivo original si falla la compresión
      compressedFiles.push(file);
    }
  }
  
  console.log(`✅ Compresión completada: ${totalFiles} archivo(s) procesados`);
  return compressedFiles;
};

/**
 * Valida si un archivo es una imagen válida
 */
export const isValidImageFile = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/heif'];
  return validTypes.includes(file.type.toLowerCase());
};

/**
 * Valida el tamaño máximo de archivo
 */
export const isValidFileSize = (file, maxSizeMB = 10) => {
  const fileSizeMB = file.size / (1024 * 1024);
  return fileSizeMB <= maxSizeMB;
};

/**
 * Convierte bytes a formato legible
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default {
  compressImage,
  compressMultipleImages,
  getFileInfo,
  isValidImageFile,
  isValidFileSize,
  formatFileSize
};