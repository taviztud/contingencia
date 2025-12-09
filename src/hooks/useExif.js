import { useState } from "react";
import exifr from "exifr";

export const useExif = () => {
  const [gpsData, setGpsData] = useState({ latitud: null, longitud: null });
  const [loading, setLoading] = useState(false);

  const extractGpsFromFile = async (file) => {
    if (!file) return;
    
    setLoading(true);
    try {
      // Configuración más robusta para manejar EXIF corruptos
      const options = {
        gps: true,
        mergeOutput: false,
        sanitize: true,          // sanitizar datos EXIF corruptos
        reviveValues: false,     // no intentar revivir valores complejos
        translateKeys: false,    // usar keys originales
        translateValues: false,  // usar valores originales
        parseSubfieldArrays: false // no parsear arrays complejos
      };
      
      const gps = await exifr.gps(file, options);
      
      if (gps && typeof gps.latitude === 'number' && typeof gps.longitude === 'number') {
        // Validar que las coordenadas estén en rangos válidos
        const lat = parseFloat(gps.latitude.toFixed(8));
        const lng = parseFloat(gps.longitude.toFixed(8));
        
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          setGpsData({
            latitud: lat,
            longitud: lng
          });
          console.log(`GPS extraído exitosamente: ${lat}, ${lng}`);
          return true;
        } else {
          console.warn("Coordenadas GPS fuera de rango válido:", lat, lng);
        }
      }
      
      setGpsData({ latitud: null, longitud: null });
      return false;
      
    } catch (error) {
      console.warn("Error extrayendo GPS de EXIF:", error.message || error);
      
      // Intentar método alternativo con configuración mínima
      try {
        const simpleGps = await exifr.gps(file, { sanitize: true });
        if (simpleGps && simpleGps.latitude && simpleGps.longitude) {
          const lat = parseFloat(simpleGps.latitude.toFixed(8));
          const lng = parseFloat(simpleGps.longitude.toFixed(8));
          
          if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
            setGpsData({ latitud: lat, longitud: lng });
            console.log(`GPS extraído con método alternativo: ${lat}, ${lng}`);
            return true;
          }
        }
      } catch (alternativeError) {
        console.warn("Método alternativo también falló:", alternativeError.message);
      }
      
      setGpsData({ latitud: null, longitud: null });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const resetGpsData = () => {
    setGpsData({ latitud: null, longitud: null });
  };

  const setGpsDataManually = (gps) => {
    if (gps && gps.latitud !== null && gps.longitud !== null) {
      setGpsData({
        latitud: gps.latitud,
        longitud: gps.longitud
      });
      return true;
    }
    return false;
  };

  return {
    gpsData,
    loading,
    extractGpsFromFile,
    resetGpsData,
    setGpsDataManually
  };
};