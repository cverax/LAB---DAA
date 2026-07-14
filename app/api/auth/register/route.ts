import { NextRequest, NextResponse } from 'next/server';
import { getCollection, saveDb } from '@/lib/database';
import { User } from '@/models/User';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre, email, password, role } = body;

    if (!nombre || !email || !password || !role) {
      return NextResponse.json(
        { error: 'Todos los campos (nombre, email, password, role) son obligatorios.' },
        { status: 400 }
      );
    }

    if (role !== 'admin' && role !== 'usuario') {
      return NextResponse.json(
        { error: 'El rol especificado no es válido.' },
        { status: 400 }
      );
    }

    const usersCollection = await getCollection('users');

    const existingUser = usersCollection.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'El correo electrónico ya se encuentra registrado.' },
        { status: 400 }
      );
    }

    // Encriptación Base64 simple para el laboratorio
    const hashedPassword = Buffer.from(password).toString('base64');

    const newUser: User = {
      id: crypto.randomUUID(),
      nombre,
      email,
      password: hashedPassword,
      role,
    };

    usersCollection.insert(newUser);
    await saveDb();

    const { password: _, ...userWithoutPassword } = newUser;

    return NextResponse.json(
      { message: 'Usuario registrado exitosamente.', user: userWithoutPassword },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Error interno del servidor al registrar el usuario.' },
      { status: 500 }
    );
  }
}