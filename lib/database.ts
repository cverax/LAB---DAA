import Loki from 'lokijs';
import path from 'path';
import fs from 'fs';

const dbDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dbDir, 'database.db');

// Garantizamos que la carpeta /data exista físicamente
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Declaración para que TypeScript no se queje de la propiedad global
declare global {
  var _lokiDb: Loki | undefined;
}

let db: Loki;

// Evitamos reconexiones duplicadas por "hot-reloading" en desarrollo
if (process.env.NODE_ENV === 'production') {
  db = new Loki(dbPath);
} else {
  if (!global._lokiDb) {
    global._lokiDb = new Loki(dbPath);
  }
  db = global._lokiDb;
}

let isInitialized = false;

// Inicializa las colecciones asegurando que existan
function ensureCollections(lokiInstance: Loki) {
  if (!lokiInstance.getCollection('users')) {
    lokiInstance.addCollection('users', { unique: ['email', 'id'] });
  }
  if (!lokiInstance.getCollection('solicitudes')) {
    lokiInstance.addCollection('solicitudes', { unique: ['id'] });
  }
}

// Promesa para sincronizar la carga física del archivo .db
export function initDatabase(): Promise<Loki> {
  return new Promise((resolve, reject) => {
    if (isInitialized) {
      return resolve(db);
    }

    const fileExists = fs.existsSync(dbPath);

    if (fileExists) {
      db.loadDatabase({}, (err) => {
        if (err) {
          return reject(err);
        }
        ensureCollections(db);
        isInitialized = true;
        resolve(db);
      });
    } else {
      ensureCollections(db);
      db.saveDatabase((err) => {
        if (err) return reject(err);
        isInitialized = true;
        resolve(db);
      });
    }
  });
}

// Helper para obtener colecciones listas para usar
export async function getCollection(name: 'users' | 'solicitudes') {
  const instance = await initDatabase();
  const col = instance.getCollection(name);
  if (!col) {
    throw new Error(`La colección ${name} no pudo ser inicializada.`);
  }
  return col;
}

// Helper para forzar el guardado físico de los datos en disco
export async function saveDb(): Promise<void> {
  return new Promise((resolve, reject) => {
    db.saveDatabase((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}
