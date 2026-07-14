"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Solicitud, EstadoSolicitud } from '@/models/Solicitud';
import { User } from '@/models/User';

export default function SolicitudesPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para el formulario de creación
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipo, setTipo] = useState('NOC - Incidente de Conectividad');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [creating, setCreating] = useState(false);

  // Verificar sesión activa y cargar datos al montar el componente
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!storedToken || !storedUser) {
      router.push('/login');
      return;
    }

    setToken(storedToken);
    setUser(JSON.parse(storedUser));
    fetchSolicitudes(storedToken);
  }, [router]);

  // Obtener la lista de solicitudes desde el Backend protegida por Token
  const fetchSolicitudes = async (authToken: string) => {
    try {
      setLoading(true);
      const response = await fetch('/api/solicitudes', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (!response.ok) throw new Error('Error al obtener solicitudes');
      const data = await response.json();
      setSolicitudes(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Crear una nueva solicitud
  const handleCreateSolicitud = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setCreating(true);

    if (!token) return;

    try {
      const response = await fetch('/api/solicitudes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ titulo, descripcion, tipo })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo crear la solicitud');
      }

      setFormSuccess('Solicitud registrada exitosamente.');
      setTitulo('');
      setDescripcion('');
      
      // Recargar lista local
      fetchSolicitudes(token);
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  };

  // Actualizar el estado de una solicitud (Acción exclusiva de Administradores)
  const handleUpdateEstado = async (id: string, nuevoEstado: EstadoSolicitud) => {
    if (!token) return;

    try {
      const response = await fetch(`/api/solicitudes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al cambiar el estado');
      }

      // Recargar la lista para reflejar los cambios
      fetchSolicitudes(token);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  // Cerrar sesión limpiando el almacenamiento
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (!user || !token) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-slate-400 animate-pulse">Verificando credenciales de seguridad...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Barra superior de Perfil y Sesión */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between p-6 bg-slate-950 border border-slate-800 rounded-xl gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-100">Panel de Operaciones</h2>
            <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              user.role === 'admin' 
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
            }`}>
              {user.role}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Operador activo: <span className="text-slate-200 font-medium">{user.nombre}</span> ({user.email})
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="self-start md:self-center bg-slate-900 hover:bg-red-950/30 hover:text-red-400 border border-slate-800 hover:border-red-900/50 text-slate-300 text-xs font-semibold py-2 px-4 rounded-lg transition-all"
        >
          Cerrar Consola
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* COLUMNA 1: Formulario de Creación (Oculto para admins si se prefiere, pero habilitado para uso general) */}
        <div className="lg:col-span-1 bg-slate-950 border border-slate-800 rounded-xl p-6 h-fit">
          <h3 className="text-md font-bold text-slate-100 mb-4 border-b border-slate-800 pb-2">
            Nueva Solicitud de Soporte
          </h3>

          {formError && (
            <div className="mb-4 p-3 bg-red-950/30 border border-red-800 text-red-200 text-xs rounded-lg">
              ⚠️ {formError}
            </div>
          )}

          {formSuccess && (
            <div className="mb-4 p-3 bg-emerald-950/30 border border-emerald-800 text-emerald-200 text-xs rounded-lg">
              ✅ {formSuccess}
            </div>
          )}

          <form onSubmit={handleCreateSolicitud} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Título del Evento
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Caída de enlace principal / Alerta de Malware"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Tipo de Requerimiento
              </label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              >
                <option value="NOC - Incidente de Conectividad">NOC - Incidente de Conectividad</option>
                <option value="SOC - Alerta de Seguridad">SOC - Alerta de Seguridad</option>
                <option value="Soporte de Software">Soporte de Software</option>
                <option value="Acceso e Identidades">Acceso e Identidades</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Descripción Técnica
              </label>
              <textarea
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe brevemente los síntomas observados o el reporte recibido."
                rows={4}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold py-2 px-4 rounded-lg text-xs uppercase tracking-wider transition-all disabled:opacity-50"
            >
              {creating ? 'Procesando...' : 'Registrar en Consola'}
            </button>
          </form>
        </div>

        {/* COLUMNA 2 y 3: Listado de Solicitudes */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-md font-bold text-slate-100">
              {user.role === 'admin' ? 'Todas las Solicitudes (Consola Global)' : 'Mis Solicitudes Registradas'}
            </h3>
            <span className="text-xs text-slate-400">
              Registros: {solicitudes.length}
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center bg-slate-950/50 border border-slate-900 rounded-xl">
              <span className="text-sm text-slate-500 animate-pulse">Sincronizando con LokiJS...</span>
            </div>
          ) : solicitudes.length === 0 ? (
            <div className="p-8 text-center bg-slate-950/50 border border-slate-800 border-dashed rounded-xl">
              <p className="text-sm text-slate-500">No hay eventos ni solicitudes cargadas en este momento.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {solicitudes.map((sol) => (
                <div 
                  key={sol.id} 
                  className="bg-slate-950 border border-slate-800 hover:border-slate-700 p-5 rounded-xl transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-cyan-400 bg-slate-900 px-2 py-1 rounded border border-slate-800 w-fit">
                      {sol.tipo}
                    </span>
                    
                    {/* Badge de Estado con color dinámico */}
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full w-fit ${
                      sol.estado === 'abierta' 
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                        : sol.estado === 'en_proceso' 
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {sol.estado.replace('_', ' ')}
                    </span>
                  </div>

                  <h4 className="text-md font-bold text-slate-100 mb-1">{sol.titulo}</h4>
                  <p className="text-sm text-slate-300 mb-4 whitespace-pre-wrap">{sol.descripcion}</p>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-slate-900 pt-3 gap-3">
                    <div className="text-[11px] text-slate-500 space-y-0.5">
                      <p>ID Solicitud: <span className="font-mono text-slate-400">{sol.id.slice(0, 8)}...</span></p>
                      <p>Creado por: <span className="text-slate-400">{sol.userEmail}</span></p>
                      <p>Fecha: <span className="text-slate-400">{new Date(sol.createdAt).toLocaleString()}</span></p>
                    </div>

                    {/* Controles de Estado Exclusivos para Administradores */}
                    {user.role === 'admin' && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Cambiar estado:</span>
                        <div className="inline-flex rounded-md shadow-sm">
                          <button
                            onClick={() => handleUpdateEstado(sol.id, 'abierta')}
                            disabled={sol.estado === 'abierta'}
                            className="bg-slate-900 hover:bg-blue-900/30 text-blue-400 text-[10px] font-bold px-2 py-1.5 rounded-l border border-slate-800 disabled:opacity-30 disabled:hover:bg-slate-900"
                          >
                            Abrir
                          </button>
                          <button
                            onClick={() => handleUpdateEstado(sol.id, 'en_proceso')}
                            disabled={sol.estado === 'en_proceso'}
                            className="bg-slate-900 hover:bg-amber-900/30 text-amber-400 text-[10px] font-bold px-2 py-1.5 border-t border-b border-slate-800 disabled:opacity-30 disabled:hover:bg-slate-900"
                          >
                            Proceso
                          </button>
                          <button
                            onClick={() => handleUpdateEstado(sol.id, 'cerrada')}
                            disabled={sol.estado === 'cerrada'}
                            className="bg-slate-900 hover:bg-emerald-900/30 text-emerald-400 text-[10px] font-bold px-2 py-1.5 rounded-r border border-slate-800 disabled:opacity-30 disabled:hover:bg-slate-900"
                          >
                            Cerrar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}