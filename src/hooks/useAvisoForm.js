import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { SUPABASE_STORAGE_BUCKET } from '../constants';

export const useAvisoForm = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const enviarAviso = async (formData) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // 1. Insertar aviso en DB
      const avisoData = {
        aviso: formData.aviso,
        fecha_inicio: formData.fechaInicio,
        hora_termino: formData.horaTermino,
        despachador: formData.despachador,
        tecnico: formData.tecnico,
        ayudante: formData.ayudante,
        atendido_por: formData.atendidoPor || null,
        direccion: formData.direccion || null,
        materiales: formData.materiales,
        trabajo: formData.trabajo,
        created_at: new Date().toISOString()
      };

      if (formData.gps) {
        avisoData.latitud = formData.gps.latitud;
        avisoData.longitud = formData.gps.longitud;
        avisoData.geolocalizacion_fuente = 'foto'; // Asumimos que viene de la foto si hay GPS
      }

      const { data: insertedAviso, error: insertError } = await supabase
        .from('avisos')
        .insert([avisoData])
        .select()
        .single();

      if (insertError) throw new Error(`Error creando aviso: ${insertError.message}`);

      const avisoId = insertedAviso.id;

      // 2. Subir Fotos y registrar en tabla fotos
      const uploadPromises = [];

      Object.entries(formData.fotos).forEach(([tipo, files]) => {
        files.forEach(fileObj => {
          if (fileObj.file) {
            const promise = (async () => {
              const fileName = `${tipo}-${Date.now()}-${Math.random().toString(36).substring(7)}`;
              const filePath = `${avisoId}/${fileName}`;

              // Upload file
              const { error: uploadError } = await supabase.storage
                .from(SUPABASE_STORAGE_BUCKET)
                .upload(filePath, fileObj.file);

              if (uploadError) throw uploadError;

              // Insert record in fotos table
              const { error: photoDbError } = await supabase
                .from('fotos')
                .insert([{
                  aviso_id: avisoId,
                  tipo: tipo,
                  archivo: filePath, // Store the path or public URL depending on preference. Path is safer for storage manipulation.
                  archivo_original: fileObj.file.name,
                  tamaño_bytes: fileObj.file.size,
                  uploaded_at: new Date().toISOString()
                }]);

              if (photoDbError) throw photoDbError;
            })();

            uploadPromises.push(promise);
          }
        });
      });

      await Promise.all(uploadPromises);

      setSuccess(true);
      return insertedAviso;

    } catch (err) {
      console.error('Error en envío:', err);
      setError(err.message || 'Error al enviar el aviso');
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