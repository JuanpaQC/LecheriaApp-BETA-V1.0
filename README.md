# Lecheria App (BETA v1.0)

Aplicacion movil para gestion y evaluacion de ganado lechero. Esta version se enfoca en autenticacion, perfiles y un panel principal con tarjetas de evaluacion. Algunas pantallas estan en fase inicial.

## Estado actual
- Autenticacion con correo y Google (Firebase Auth).
- Perfil de usuario con edicion de nombre/rol y foto (Cloudinary).
- Panel principal con tarjetas de evaluacion (salud, peso, genetica, inventario).
- Clima actual con geolocalizacion (Open-Meteo).
- Configuracion de tema, idioma y seccion "About".
- Pantallas base para registros y sincronizacion (en construccion).

## Stack
- Expo + React Native + Expo Router
- NativeWind + Tailwind
- Firebase Auth + Firestore
- Expo Auth Session (Google)
- Expo Location + Open-Meteo
- Expo Image Picker + Cloudinary
- i18n (ES/EN)

## Integraciones importantes (hasta el momento)
- Firebase Auth y Firestore para autenticacion y perfiles.
- Google OAuth via Expo Auth Session.
- Cloudinary para subida de fotos de perfil.
- Open-Meteo para clima actual sin API key.
- Expo Location para permisos de ubicacion.

## Instalacion
1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar variables de entorno:
   ```bash
   cp .env.example .env
   ```
3. Iniciar Expo:
   ```bash
   npx expo start
   ```

Opcionales:
- `npm run android`
- `npm run ios`
- `npm run web`

## Variables de entorno
Revisa `.env.example`. Principales:
- `EXPO_PUBLIC_FIREBASE_API_KEY` (requerida)
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN` (requerida)
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID` (requerida)
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` (requerida)
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` (requerida)
- `EXPO_PUBLIC_FIREBASE_APP_ID` (requerida)
- `EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID` (opcional)
- `EXPO_PUBLIC_AUTH_ACTION_URL` (requerida para emails de verificacion/reset)
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (opcional si no usas Google Sign-In)
- `EXPO_PUBLIC_EXPO_PROJECT_FULL_NAME` (requerida para usar el proxy de Expo Go)
- `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME` (opcional, fotos de perfil)
- `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` (opcional, fotos de perfil)

## Developers
- Juanpa Quesada - Lead Software Engineer
- Rafael Molina - Senior Agronomy Engineer
- Edwim Esquivel - Senior Forestal Engineer

## Publicacion en GitHub (sin datos sensibles)
- No subir `.env` ni credenciales.
- Las claves de Firebase se cargan via variables de entorno en `src/lib/firebase.ts`.
- Mantener `node_modules`, `.expo` y builds fuera del repositorio (ya ignorados en `.gitignore`).
