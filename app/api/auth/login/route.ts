import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'El email y la contraseña son obligatorios.' },
        { status: 400 }
      );
    }

    const usersCollection = await getCollection('users');
    const user = usersCollection.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { error: 'Credenciales incorrectas (usuario no encontrado).' },
        { status: 401 }
      );
    }

    const incomingHashedPassword = Buffer.from(password).toString('base64');

    if (user.password !== incomingHashedPassword) {
      return NextResponse.json(
        { error: 'Credenciales incorrectas (contraseña inválida).' },
        { status: 401 }
      );
    }

    // Guardamos id, email y rol en un token estructurado en Base64
    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };
    
    const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');

    return NextResponse.json({
      message: 'Inicio de sesión exitoso.',
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        role: user.role,
      },
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Error interno del servidor al iniciar sesión.' },
      { status: 500 }
    );
  }
}