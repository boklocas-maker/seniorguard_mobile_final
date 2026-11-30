import AsyncStorage from '@react-native-async-storage/async-storage'
import { getApp, getApps, initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
}

// Avisa no ambiente de desenvolvimento se faltar alguma variável do arquivo .env
const variaveisAusentes = Object.entries(firebaseConfig)
  .filter(([, valor]) => !valor)
  .map(([chave]) => chave)

if (variaveisAusentes.length && __DEV__) {
  console.error(
    `[Firebase] Variáveis de ambiente ausentes: ${variaveisAusentes.join(', ')}. ` +
      'Copie o arquivo .env.example para .env e preencha os valores do projeto Firebase.',
  )
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const autenticacao = (() => {
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })
  } catch {
    return getAuth(app)
  }
})()

export const bancoDados = getFirestore(app)
