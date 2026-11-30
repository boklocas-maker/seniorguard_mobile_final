// Entidades do domínio do SeniorGuard.
// Seguindo o padrão do projeto: `type` para entidades e `interface` para props de componentes.

export type PapelUsuario = 'idoso' | 'cuidador'

export type UsuarioAplicativo = {
  uid: string
  email: string | null
  nome: string
  papel: PapelUsuario
  seniorId?: string
}

export type PerfilIdoso = {
  nome: string
  idade: number
  condicao: string
  endereco: string
  cuidador: string
}

export type LembreteMedicamento = {
  id: string
  nome: string
  dosagem: string
  horario: string
  tomado: boolean
}

export type ContatoEmergencia = {
  id: string
  nome: string
  telefone: string
}

export type EventoSeguranca = {
  id: string
  titulo: string
  descricao: string
  resolvido: boolean
  horario: string
}
