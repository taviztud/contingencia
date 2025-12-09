import { useState, useEffect } from 'react';
// import { supabase } from '../lib/supabase'; // We could implement DB fetch here later

export const usePersonal = () => {
  const [personal, setPersonal] = useState({
    tecnicos: [],
    ayudantes: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarPersonal = async () => {
      // TODO: Fetch from Supabase 'profiles' table when roles are defined
      // For now, use the hardcoded list as in the original app's fallback
      try {
        setLoading(true);
        // const { data, error } = await supabase.from('profiles').select('*');
        // if (error) throw error;

        // Simulating data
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
      } catch (err) {
        console.error('Error loading personal:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    cargarPersonal();
  }, []);

  const tecnicosNombres = personal.tecnicos.map(t => t.nombre);
  const ayudantesNombres = personal.ayudantes.map(a => a.nombre);

  return {
    personal,
    tecnicos: tecnicosNombres,
    ayudantes: ayudantesNombres,
    loading,
    error
  };
};