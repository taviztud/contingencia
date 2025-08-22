import { useState } from 'react';
import { apiService } from '../services/api';

export const useAvisoForm = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const enviarAviso = async (formData) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      if (formData.fotos && Object.values(formData.fotos).some(arr => arr.length > 0)) {
        // Hay fotos, usar FormData y endpoint /files
        const apiData = new FormData();

        // Agregar campos del formulario
        Object.entries(formData).forEach(([key, value]) => {
          if (key !== 'fotos' && key !== 'gps' && value !== null && value !== undefined) {
            apiData.append(key, value);
          }
        });

        // Agregar coordenadas GPS si existen
        if (formData.gps) {
          apiData.append('latitud', formData.gps.latitud);
          apiData.append('longitud', formData.gps.longitud);
        }

        // Agregar archivos por categoría (ya comprimidos)
        Object.entries(formData.fotos).forEach(([tipo, files]) => {
          files.forEach(fileObj => {
            if (fileObj.file) {
              // Los archivos ya vienen comprimidos desde PhotoUpload
              apiData.append(tipo, fileObj.file);
              
              // Log para verificar compresión
              const sizeInMB = (fileObj.file.size / 1024 / 1024).toFixed(2);
              console.log(`Enviando ${tipo}: ${fileObj.file.name} (${sizeInMB}MB)${fileObj.compressed ? ' [COMPRIMIDO]' : ' [ORIGINAL]'}`);
            }
          });
        });

        console.log('Enviando FormData con archivos...');
        const response = await apiService.post('/avisos', apiData);
        setSuccess(true);
        return response;
        
      } else {
        // No hay fotos, enviar JSON simple al endpoint /json
        const jsonData = { ...formData };
        delete jsonData.fotos;

        console.log('Enviando datos JSON (sin fotos):', jsonData);
        const response = await apiService.post('/avisos', jsonData);
        setSuccess(true);
        return response;
      }

    } catch (err) {
      setError(err.message || 'Error al enviar el formulario');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setLoading(false);
    setError(null);
    setSuccess(false);
  };

  return {
    loading,
    error,
    success,
    enviarAviso,
    resetForm
  };
};