import type { PapelUsuario } from './modelos'

// Dados informados no formulário de login.
export type DadosLogin = {
  email: string
  senha: string
}

// Dados informados no formulário de cadastro de um novo usuário.
export type DadosCadastro = DadosLogin & {
  nome: string
  confirmacaoSenha: string
  papel: PapelUsuario
}

// Campos que podem receber mensagens de erro de validação.
export type CampoFormulario = 'nome' | 'email' | 'senha' | 'confirmacaoSenha'

export type ErrosValidacao = Partial<Record<CampoFormulario, string>>

// Resultado padronizado das operações de autenticação (cadastro, login e logout).
export type ResultadoOperacao =
  | { sucesso: true }
  | { sucesso: false; mensagem: string }
