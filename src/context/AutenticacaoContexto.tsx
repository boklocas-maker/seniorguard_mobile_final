import AsyncStorage from '@react-native-async-storage/async-storage'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { doc, onSnapshot, type DocumentData } from 'firebase/firestore'
import { createContext, useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react'
import { autenticacao, bancoDados } from '../services/firebase'
import { traduzirErroFirebase } from '../services/errosFirebase'
import type { PapelUsuario, UsuarioAplicativo } from '../types'

export interface AutenticacaoContextoObjeto {
  usuarioContexto: UsuarioAplicativo | null
  carregando: boolean
  erroSessao: string | null
  logarContexto: (dadosUsuario: UsuarioAplicativo) => Promise<void>
  deslogarContexto: () => Promise<void>
  marcarCadastroEmAndamento: (emAndamento: boolean) => void
}

export const AutenticacaoContexto = createContext<AutenticacaoContextoObjeto | undefined>(undefined)

const chaveCache = (uid: string) => `sg_usuario_${uid}`

// O Firestore guarda o papel em inglês ("senior" / "caregiver"), compartilhado com o projeto web.
function converterPapel(role: unknown): PapelUsuario | undefined {
  if (role === 'senior' || role === 'idoso') return 'idoso'
  if (role === 'caregiver' || role === 'cuidador') return 'cuidador'
  return undefined
}

async function lerCache(uid: string): Promise<Partial<UsuarioAplicativo>> {
  try {
    const salvo = await AsyncStorage.getItem(chaveCache(uid))
    return salvo ? (JSON.parse(salvo) as Partial<UsuarioAplicativo>) : {}
  } catch (erro) {
    if (__DEV__) console.warn('[Autenticação] Cache local inválido, ignorando.', erro)
    return {}
  }
}

async function salvarCache(usuario: UsuarioAplicativo): Promise<void> {
  try {
    await AsyncStorage.setItem(chaveCache(usuario.uid), JSON.stringify(usuario))
  } catch (erro) {
    if (__DEV__) console.warn('[Autenticação] Não foi possível salvar o cache local.', erro)
  }
}

function montarUsuario(user: User, documento: DocumentData | undefined, cache: Partial<UsuarioAplicativo>): UsuarioAplicativo {
  const nome =
    (typeof documento?.displayName === 'string' && documento.displayName) ||
    cache.nome ||
    user.displayName ||
    user.email?.split('@')[0] ||
    'Usuário'

  return {
    uid: user.uid,
    email: user.email,
    nome,
    papel: converterPapel(documento?.role) ?? cache.papel ?? 'cuidador',
    seniorId: typeof documento?.seniorId === 'string' ? documento.seniorId : cache.seniorId,
  }
}

export function AutenticacaoProvider({ children }: PropsWithChildren) {
  const [usuarioContexto, setUsuarioContexto] = useState<UsuarioAplicativo | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erroSessao, setErroSessao] = useState<string | null>(null)

  // Enquanto um cadastro está em andamento, o listener não publica o usuário:
  // quem publica é o próprio fluxo de cadastro (logarContexto), já com nome e papel gravados.
  const cadastroEmAndamento = useRef(false)

  useEffect(() => {
    let cancelarDocumento: (() => void) | undefined
    let versao = 0

    const cancelarAutenticacao = onAuthStateChanged(
      autenticacao,
      async (user) => {
        const versaoAtual = ++versao
        cancelarDocumento?.()
        cancelarDocumento = undefined

        if (!user) {
          setUsuarioContexto(null)
          setCarregando(false)
          return
        }

        const cache = await lerCache(user.uid)
        if (versaoAtual !== versao) return // o usuário mudou enquanto o cache era lido

        const publicar = (documento: DocumentData | undefined) => {
          if (cadastroEmAndamento.current) return
          const usuario = montarUsuario(user, documento, cache)
          setUsuarioContexto(usuario)
          setCarregando(false)
          void salvarCache(usuario)
        }

        cancelarDocumento = onSnapshot(
          doc(bancoDados, 'usuarios', user.uid),
          (snap) => {
            setErroSessao(null)
            publicar(snap.exists() ? snap.data() : undefined)
          },
          (erro) => {
            // Sem acesso ao Firestore (offline ou regras), usa os dados locais para não travar o app.
            setErroSessao(traduzirErroFirebase(erro, 'Não foi possível carregar os dados da conta.'))
            publicar(undefined)
          },
        )
      },
      (erro) => {
        setErroSessao(traduzirErroFirebase(erro, 'Não foi possível verificar a sessão.'))
        setUsuarioContexto(null)
        setCarregando(false)
      },
    )

    return () => {
      versao++
      cancelarDocumento?.()
      cancelarAutenticacao()
    }
  }, [])

  const logarContexto = useCallback(async (dadosUsuario: UsuarioAplicativo) => {
    setUsuarioContexto(dadosUsuario)
    setCarregando(false)
    await salvarCache(dadosUsuario)
  }, [])

  const deslogarContexto = useCallback(async () => {
    setUsuarioContexto(null)
    setErroSessao(null)
  }, [])

  const marcarCadastroEmAndamento = useCallback((emAndamento: boolean) => {
    cadastroEmAndamento.current = emAndamento
  }, [])

  const valor = useMemo<AutenticacaoContextoObjeto>(
    () => ({ usuarioContexto, carregando, erroSessao, logarContexto, deslogarContexto, marcarCadastroEmAndamento }),
    [usuarioContexto, carregando, erroSessao, logarContexto, deslogarContexto, marcarCadastroEmAndamento],
  )

  return <AutenticacaoContexto.Provider value={valor}>{children}</AutenticacaoContexto.Provider>
}
