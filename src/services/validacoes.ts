import type { DadosCadastro, DadosLogin, ErrosValidacao } from '../types'

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const TAMANHO_MINIMO_SENHA = 6

function validarEmail(email: string): string | undefined {
  if (!email.trim()) return 'Informe o e-mail.'
  if (!REGEX_EMAIL.test(email.trim())) return 'Informe um e-mail válido.'
  return undefined
}

function validarSenha(senha: string): string | undefined {
  if (!senha) return 'Informe a senha.'
  if (senha.length < TAMANHO_MINIMO_SENHA) return `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`
  return undefined
}

function removerVazios(erros: ErrosValidacao): ErrosValidacao {
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => Boolean(mensagem))) as ErrosValidacao
}

export function validarLogin({ email, senha }: DadosLogin): ErrosValidacao {
  return removerVazios({
    email: validarEmail(email),
    senha: senha ? undefined : 'Informe a senha.',
  })
}

export function validarCadastro({ nome, email, senha, confirmacaoSenha }: DadosCadastro): ErrosValidacao {
  const nomeLimpo = nome.trim()

  return removerVazios({
    nome: !nomeLimpo
      ? 'Informe o nome completo.'
      : nomeLimpo.split(/\s+/).length < 2
        ? 'Informe nome e sobrenome.'
        : undefined,
    email: validarEmail(email),
    senha: validarSenha(senha),
    confirmacaoSenha: !confirmacaoSenha
      ? 'Confirme a senha.'
      : confirmacaoSenha !== senha
        ? 'As senhas não coincidem.'
        : undefined,
  })
}

export function primeiroErro(erros: ErrosValidacao): string | null {
  return Object.values(erros).find(Boolean) ?? null
}
