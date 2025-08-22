import { API_BASE_URL } from '../utils/constants';
import authService from './auth';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...authService.getAuthHeader(),
        ...options.headers,
      },
      ...options,
    };

    // Si es FormData (para uploads), no establecer Content-Type
    if (options.body instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    try {
      const response = await fetch(url, config);
      
      // Handle authentication errors
      if (response.status === 401) {
        // Token expired or invalid, clear auth and redirect to login
        authService.clearAuth();
        window.dispatchEvent(new CustomEvent('auth:logout'));
        throw new Error('Sesión expirada. Por favor inicia sesión nuevamente.');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  // GET request
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  // POST request
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  // PUT request
  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Health check
  async healthCheck() {
    return this.get('/health');
  }

  // Avisos endpoints
  async crearAviso(avisoData) {
    return this.post('/avisos', avisoData);
  }

  async listarAvisos(filters = {}) {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        queryParams.append(key, value);
      }
    });

    const endpoint = queryParams.toString() 
      ? `/avisos?${queryParams.toString()}`
      : '/avisos';
    
    console.log('API: Llamando endpoint:', endpoint);
    console.log('API: Filtros enviados:', filters);
    
    return this.get(endpoint);
  }

  async obtenerAviso(id) {
    return this.get(`/avisos/${id}`);
  }

  async actualizarEstadoAviso(id, estado) {
    return this.put(`/avisos/${id}/estado`, { estado });
  }

  async actualizarAviso(id, avisoData) {
    return this.put(`/avisos/${id}`, avisoData);
  }

  async eliminarAviso(id) {
    return this.delete(`/avisos/${id}`);
  }

  // Estadísticas endpoints
  async obtenerEstadisticas() {
    return this.get('/estadisticas');
  }

  // Personal endpoints
  async obtenerPersonal() {
    return this.get('/personal');
  }

  // Exportación endpoints
  async exportarExcel(avisoIds) {
    const url = `${this.baseURL}/export/excel`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeader(),
        },
        body: JSON.stringify({ avisoIds }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Crear blob y descargar
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `avisos_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      return { success: true };
    } catch (error) {
      console.error('Error exportando Excel:', error);
      throw error;
    }
  }

  async exportarPDF(avisoId) {
    const url = `${this.baseURL}/export/pdf/${avisoId}`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeader(),
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Crear blob y descargar
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      
      // Obtener nombre del archivo del header si está disponible
      const contentDisposition = response.headers.get('content-disposition');
      let filename = `aviso_${avisoId}.pdf`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      return { success: true };
    } catch (error) {
      console.error('Error exportando PDF:', error);
      throw error;
    }
  }

  // Archivos y descarga
  getPhotoUrl(avisoId, tipo, archivo) {
    return `${this.baseURL.replace('/contingencia/api', '')}/uploads/avisos/${avisoId}/${tipo}/${archivo}`;
  }

  async descargarFoto(avisoId, tipo, archivo) {
    const url = this.getPhotoUrl(avisoId, tipo, archivo);
    const link = document.createElement('a');
    link.href = url;
    link.download = archivo;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export const apiService = new ApiService();