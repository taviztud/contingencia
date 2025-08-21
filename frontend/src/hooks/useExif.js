import { useState } from "react";
import exifr from "exifr";

export const useExif = () => {
  const [gpsData, setGpsData] = useState({ latitud: null, longitud: null });
  const [loading, setLoading] = useState(false);

  const extractGpsFromFile = async (file) => {
    if (!file) return;
    
    setLoading(true);
    try {
      const gps = await exifr.gps(file);
      if (gps && gps.latitude && gps.longitude) {
        setGpsData({
          latitud: parseFloat(gps.latitude.toFixed(8)),
          longitud: parseFloat(gps.longitude.toFixed(8))
        });
        return true;
      } else {
        setGpsData({ latitud: null, longitud: null });
        return false;
      }
    } catch (error) {
      console.warn("Error extrayendo GPS de EXIF:", error);
      setGpsData({ latitud: null, longitud: null });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const resetGpsData = () => {
    setGpsData({ latitud: null, longitud: null });
  };

  return {
    gpsData,
    loading,
    extractGpsFromFile,
    resetGpsData
  };
};