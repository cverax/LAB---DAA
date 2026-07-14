import { NextRequest, NextResponse } from 'next/server';
import { getCollection, saveDb } from '@/lib/database';
import { Solicitud } from '@/models/Solicitud';
import crypto from 'crypto';

// Helper de trinchera para validar el token Base64 en el Header Authorization
function getAuthUser(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  try {
    const token = authHeader.split(' ')[1];
    const decodedPayload = Buffer.from(token, 'base64').toString('utf-8');
    return JSON.parse(decodedPayload); // Retorna { id, email, role }
  } catch {
    return null;
  }
}

// 1. GET: Listar solicitudes filtradas por rol
export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado. Token inválido o ausente.' }, { status: 401 });
    }

    const solicitudesCol = await getCollection('solicitudes');
    let listaSolicitudes: Solicitud[] = [];

    if (user.role === 'admin') {
      // El Administrador ve absolutamente todo en el sistema
      listaSolicitudes = solicitudesCol.find();
    } else {
      // El Usuario estándar solo ve las solicitudes que él mismo creó
      listaSolicitudes = solicitudesCol.find({ userId: user.id });
    }

    return NextResponse.json(listaSolicitudes, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener las solicitudes.' }, { status: 500 });
  }
}

// 2. POST: Crear una nueva solicitud (Cualquier usuario autenticado)
export async function POST(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const body = await request.json();
    const { titulo, descripcion, tipo } = body;

    if (!titulo || !descripcion || !tipo) {
      return NextResponse.json({ error: 'Los campos titulo, descripcion y tipo son obligatorios.' }, { status: 400 });
    }

    const solicitudesCol = await getCollection('solicitudes');

    const nuevaSolicitud: Solicitud = {
      id: crypto.randomUUID(),
      userId: user.id,
      userEmail: user.email,
      titulo,
      descripcion,
      tipo,
      estado: 'abierta', // Por defecto inicia abierta administrativamente
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    solicitudesCol.insert(nuevaSolicitud);
    await saveDb();

    return NextResponse.json({ message: 'Solicitud creada con éxito.', solicitud: nuevaSolicitud }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Error al procesar la solicitud.' }, { status: 500 });
  }
}