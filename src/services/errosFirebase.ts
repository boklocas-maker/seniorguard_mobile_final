import { FirebaseError } from 'firebase/app'

// Traduz os códigos de erro do Firebase (Authentication e Firestore)
// para mensagens claras em português, exibidas ao usuário.
const MENSAGENS: Record<string, string> = {
  // Authentication
  'auth/email-already-in-use': 'Este e-mail já está sendo usado por outra conta.',
  'auth/invalid-email': 'O e-mail informado é inválido.',
  'auth/weak-password': 'A senha é muito fraca. Use pelo menos 6 caracteres.',
  'auth/missing-password': 'Informe a senha.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-login-credentials': 'E-mail ou senha incorretos.',
  'auth/user-disabled': 'Esta conta foi desativada. Procure o suporte.',
  'auth/too-many-requests': 'Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.',
  'auth/network-request-failed': 'Sem conexão com a internet. Verifique sua rede e tente novamente.',
  'auth/operation-not-allowed': 'O login por e-mail e senha não está habilitado no Firebase.',
  'auth/requires-recent-login': 'Por segurança, entre novamente na sua conta.',
  'auth/invalid-api-key': 'Configuração do Firebase inválida. Verifique o arquivo .env.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Configuração do Firebase inválida. Verifique o arquivo .env.',
  // Firestore
  'permission-denied': 'Você não tem permissão para acessar estes dados.',
  'unavailable': 'Serviço indisponível no momento. Verifique sua conexão.',
  'not-found': 'Registro não encontrado.',
  'deadline-exceeded': 'A operação demorou demais. Tente novamente.',
  'unauthenticated': 'Sua sessão expirou. Entre novamente.',
}

export function traduzirErroFirebase(erro: unknown, mensagemPadrao = 'Ocorreu um erro inesperado. Tente novamente.'): string {
  if (erro instanceof FirebaseError) {
    const codigo = erro.code.replace(/^firestore\//, '')
    if (__DEV__) console.warn(`[Firebase] ${erro.code}: ${erro.message}`)
    return MENSAGENS[codigo] ?? `${mensagemPadrao} (${erro.code})`
  }

  if (__DEV__) console.warn('[Erro inesperado]', erro)
  return mensagemPadrao
}
