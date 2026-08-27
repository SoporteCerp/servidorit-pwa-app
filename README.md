# ServidorIT PWA - Control de Reparaciones

App web progresiva (PWA) para gestionar reparaciones de PC y laptops. Se instala desde Safari en tu iPhone como una app normal.

## Configuracion

### 1. Firebase
1. Crea un proyecto en https://console.firebase.google.com/
2. Habilita **Authentication** > Email/Password
3. Habilita **Firestore Database**
4. Edita `src/services/firebase.js` con tus credenciales

### 2. Reglas de Firestore
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Desarrollo

```bash
npm install
npm run dev
```

Abre http://localhost:5173 en tu navegador.

## Desplegar (Gratis)

### Opcion 1: Vercel (Recomendado)
1. Sube el codigo a GitHub
2. Ve a https://vercel.com y crea cuenta gratis
3. Importa el proyecto desde GitHub
4. Se despliega automaticamente

### Opcion 2: Netlify
1. Sube el codigo a GitHub
2. Ve a https://netlify.com y crea cuenta gratis
3. Importa el proyecto
4. Build command: `npm run build`
5. Publish directory: `dist`

## Instalar en iPhone

1. Abre Safari en tu iPhone
2. Ve a la URL de tu app (ej: https://tu-app.vercel.app)
3. Toca el boton de **Compartir** (cuadro con flecha)
4. Selecciona **Agregar a pantalla de inicio**
5. Ponle nombre y toca **Agregar**

Listo! La app aparece en tu pantalla de inicio como una app normal.

## Funcionalidades

- Dashboard con estadisticas
- CRUD de clientes con historial
- Reparaciones con estados y costos
- Inventario con alertas de stock bajo
- Facturas y registro de pagos
- Notificaciones automaticas
