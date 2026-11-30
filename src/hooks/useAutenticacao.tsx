import { useContext } from 'react'
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { AutenticacaoContexto } from '../context/AutenticacaoContexto'
import { autenticacao, bancoDados } from '../services/firebase'
import { traduzirErroFirebase } from '../services/errosFirebase'
import { primeiroErro, validarCadastro, validarLogin } from '../services/validacoes'
import type { DadosCadastro, DadosLogin, ResultadoOperacao, UsuarioAplicativo } from '../types'

const falha = (mensagem: string): ResultadoOperacao => ({ sucesso: false, mensagem })

export function useAutenticacao() {
  const autenticacaoContexto = useContext(AutenticacaoContexto)

  if (autenticacaoContexto === undefined) {
    throw new Error('Falta o <AutenticacaoProvider> na aplicação!')
  }

  const { usuarioContexto, carregando, erroSessao, logarContexto, deslogarContexto, marcarCadastroEmAndamento } =
    autenticacaoContexto

  // Criação de novo usuário: Authentication + perfil (displayName) + documento em "usuarios".
  // Se alguma etapa após a criação da conta falhar, a conta é removida para não ficar incompleta.
  const criarAutenticacaoUsuario = async (dados: DadosCadastro): Promise<ResultadoOperacao> => {
    const erroValidacao = primeiroErro(validarCadastro(dados))
    if (erroValidacao) return falha(erroValidacao)

    const nome = dados.nome.trim().replace(/\s+/g, ' ')
    const email = dados.email.trim().toLowerCase()

    marcarCadastroEmAndamento(true)
    try {
      const { user } = await createUserWithEmailAndPassword(autenticacao, email, dados.senha)

      try {
        await updateProfile(user, { displayName: nome })
        await setDoc(
          doc(bancoDados, 'usuarios', user.uid),
          {
            uid: user.uid,
            email: user.email,
            displayName: nome,
            role: dados.papel === 'idoso' ? 'senior' : 'caregiver',
            createdAt: serverTimestamp(),
          },
          { merge: true },
        )
      } catch (erroPerfil) {
        await deleteUser(user).catch(() => signOut(autenticacao).catch(() => undefined))
        return falha(traduzirErroFirebase(erroPerfil, 'Não foi possível salvar os dados do cadastro. Tente novamente.'))
      }

      const usuario: UsuarioAplicativo = { uid: user.uid, email: user.email, nome, papel: dados.papel }
      await logarContexto(usuario)
      return { sucesso: true }
    } catch (erro) {
      return falha(traduzirErroFirebase(erro, 'Não foi possível criar a conta.'))
    } finally {
      marcarCadastroEmAndamento(false)
    }
  }

  // Validação do usuário (login com e-mail e senha). O contexto é atualizado pelo onAuthStateChanged.
  const validarUsuario = async (dados: DadosLogin): Promise<ResultadoOperacao> => {
    const erroValidacao = primeiroErro(validarLogin(dados))
    if (erroValidacao) return falha(erroValidacao)

    try {
      await signInWithEmailAndPassword(autenticacao, dados.email.trim().toLowerCase(), dados.senha)
      return { sucesso: true }
    } catch (erro) {
      return falha(traduzirErroFirebase(erro, 'Não foi possível entrar.'))
    }
  }

  // Deslogar: encerra a sessão no Firebase e limpa o contexto.
  const deslogar = async (): Promise<ResultadoOperacao> => {
    try {
      await signOut(autenticacao)
      await deslogarContexto()
      return { sucesso: true }
    } catch (erro) {
      return falha(traduzirErroFirebase(erro, 'Não foi possível sair da conta.'))
    }
  }

  return { usuarioContexto, carregando, erroSessao, criarAutenticacaoUsuario, validarUsuario, deslogar }
}
