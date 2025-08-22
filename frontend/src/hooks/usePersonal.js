import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

/**
 * Hook personalizado para cargar personal (técnicos y ayudantes) desde el backend
 */
export const usePersonal = () => {
  const [personal, setPersonal] = useState({
    tecnicos: [],
    ayudantes: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarPersonal = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.obtenerPersonal();
        
        if (response.success) {
          setPersonal(response.data);
        } else {
          throw new Error(response.message || 'Error al cargar personal');
        }
      } catch (err) {
        console.error('Error cargando personal:', err);
        setError(err.message);
        
        // Fallback a los valores por defecto si falla la carga
        setPersonal({
          tecnicos: [
            { nombre: "Ángel" },
            { nombre: "Sebastián" }, 
            { nombre: "Franko" }
          ],
          ayudantes: [
            { nombre: "Luis" },
            { nombre: "Diego" },
            { nombre: "Aaron" }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    cargarPersonal();
  }, []);

  // Extraer solo los nombres activos para compatibilidad con código existente
  const tecnicosNombres = personal.tecnicos
    .filter(t => t.activo !== false)
    .map(t => t.nombre);
    
  const ayudantesNombres = personal.ayudantes
    .filter(a => a.activo !== false)
    .map(a => a.nombre);

  return {
    personal,
    tecnicos: tecnicosNombres,
    ayudantes: ayudantesNombres,
    loading,
    error
  };
};