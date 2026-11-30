import AsyncStorage from '@react-native-async-storage/async-storage'
import { collection, doc, onSnapshot, query, updateDoc, where, type DocumentData } from 'firebase/firestore'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { Linking } from 'react-native'
import { useAutenticacao } from '../hooks/useAutenticacao'
import { bancoDados } from '../services/firebase'
import { traduzirErroFirebase } from '../services/errosFirebase'
import type { ContatoEmergencia, EventoSeguranca, LembreteMedicamento, PerfilIdoso } from '../types'

export interface AplicativoContextoObjeto {
  perfil: PerfilIdoso
  lembretes: LembreteMedicamento[]
  contatos: ContatoEmergencia[]
  eventos: EventoSeguranca[]
  carregandoDados: boolean
  erro: string | null
  limparErro: () => void
  acionarEmergencia: () => void
  alternarLembrete: (id: string) => Promise<void>
  resolverEvento: (id: string) => void
  ligarParaContato: (telefone: string) => Promise<void>
}

type DadosLocais = {
  perfil?: PerfilIdoso
  lembretes?: LembreteMedicamento[]
  contatos?: ContatoEmergencia[]
  eventos?: EventoSeguranca[]
}

const perfilInicial: PerfilIdoso = { nome: '', idade: 0, condicao: '', endereco: '', cuidador: '' }
const chaveDados = (uid: string) => `sg_profile_${uid}`

const ContextoAplicativo = createContext<AplicativoContextoObjeto | null>(null)

// Conversores dos documentos do Firestore (campos em inglês, compartilhados com o web) para as entidades do app.
const mapearPerfil = (data: DocumentData, cuidadorPadrao = ''): PerfilIdoso => ({
  nome: String(data.name ?? ''),
  idade: Number(data.age ?? 0),
  condicao: String(data.condition ?? ''),
  endereco: String(data.homeAddress ?? ''),
  cuidador: String(data.caregiverName ?? cuidadorPadrao),
})

const mapearLembrete = (id: string, data: DocumentData): LembreteMedicamento => ({
  id,
  nome: String(data.name ?? data.nome ?? ''),
  dosagem: String(data.dosage ?? data.dosagem ?? ''),
  horario: String(data.time ?? data.horario ?? ''),
  tomado: Boolean(data.taken),
})

const mapearContato = (id: string, data: DocumentData): ContatoEmergencia => ({
  id,
  nome: String(data.name ?? data.nome ?? ''),
  telefone: String(data.phone ?? data.telefone ?? ''),
})

async function lerDadosLocais(uid: string): Promise<DadosLocais> {
  try {
    const salvo = await AsyncStorage.getItem(chaveDados(uid))
    return salvo ? (JSON.parse(salvo) as DadosLocais) : {}
  } catch (erro) {
    if (__DEV__) console.warn('[Dados] Cache local inválido, ignorando.', erro)
    return {}
  }
}

export function AplicativoProvider({ children }: PropsWithChildren) {
  const { usuarioContexto } = useAutenticacao()
  const uid = usuarioContexto?.uid
  const papel = usuarioContexto?.papel
  const nomeUsuario = usuarioContexto?.nome ?? ''
  const seniorIdUsuario = usuarioContexto?.seniorId

  const [perfil, setPerfil] = useState<PerfilIdoso>(perfilInicial)
  const [lembretes, setLembretes] = useState<LembreteMedicamento[]>([])
  const [contatos, setContatos] = useState<ContatoEmergencia[]>([])
  const [eventos, setEventos] = useState<EventoSeguranca[]>([])
  const [seniorIdDoCuidador, setSeniorIdDoCuidador] = useState<string | undefined>(undefined)
  const [carregandoDados, setCarregandoDados] = useState(Boolean(uid))
  const [erro, setErro] = useState<string | null>(null)
  const [uidAnterior, setUidAnterior] = useState(uid)

  // O idoso já tem o seniorId no próprio cadastro; o cuidador descobre pelo vínculo em "idosos".
  const seniorIdVinculado = papel === 'idoso' ? seniorIdUsuario : seniorIdDoCuidador

  // Ao trocar de usuário (login/logout), limpa os dados da sessão anterior durante a renderização.
  if (uid !== uidAnterior) {
    setUidAnterior(uid)
    setPerfil(perfilInicial)
    setLembretes([])
    setContatos([])
    setEventos([])
    setSeniorIdDoCuidador(undefined)
    setErro(null)
    setCarregandoDados(Boolean(uid))
  }

  const registrarErro = useCallback((causa: unknown, mensagemPadrao: string) => {
    setErro(traduzirErroFirebase(causa, mensagemPadrao))
  }, [])

  // 1. Carrega o cache local do usuário logado.
  useEffect(() => {
    if (!uid) return

    let ativo = true
    void lerDadosLocais(uid).then((dados) => {
      if (!ativo) return
      // O cache só preenche o que o Firestore ainda não entregou, para não sobrescrever dados mais novos.
      setPerfil((atual) => (atual.nome ? atual : (dados.perfil ?? perfilInicial)))
      setLembretes((atual) => (atual.length ? atual : (dados.lembretes ?? [])))
      setContatos((atual) => (atual.length ? atual : (dados.contatos ?? [])))
      setEventos((atual) => (atual.length ? atual : (dados.eventos ?? [])))
      setCarregandoDados(false)
    })

    return () => {
      ativo = false
    }
  }, [uid])

  // 2. Remédios e perfil do idoso em tempo real.
  useEffect(() => {
    if (!uid) return

    const cancelarRemedios = onSnapshot(
      collection(bancoDados, 'remedios'),
      (snap) => setLembretes(snap.docs.map((item) => mapearLembrete(item.id, item.data()))),
      (causa) => registrarErro(causa, 'Não foi possível carregar os remédios.'),
    )

    let cancelarPerfil: () => void = () => undefined

    if (papel === 'idoso' && seniorIdUsuario) {
      cancelarPerfil = onSnapshot(
        doc(bancoDados, 'idosos', seniorIdUsuario),
        (snap) => {
          if (snap.exists()) setPerfil(mapearPerfil(snap.data()))
        },
        (causa) => registrarErro(causa, 'Não foi possível carregar o perfil.'),
      )
    } else if (papel === 'cuidador') {
      cancelarPerfil = onSnapshot(
        query(collection(bancoDados, 'idosos'), where('caregiverUid', '==', uid)),
        (snap) => {
          const item = snap.docs[0]
          if (!item) return
          setSeniorIdDoCuidador(item.id)
          setPerfil(mapearPerfil(item.data(), nomeUsuario))
        },
        (causa) => registrarErro(causa, 'Não foi possível carregar o idoso vinculado.'),
      )
    }

    return () => {
      cancelarRemedios()
      cancelarPerfil()
    }
  }, [uid, papel, seniorIdUsuario, nomeUsuario, registrarErro])

  // 3. Contatos de emergência do idoso vinculado.
  useEffect(() => {
    if (!seniorIdVinculado) return

    return onSnapshot(
      collection(bancoDados, 'idosos', seniorIdVinculado, 'contatos'),
      (snap) => setContatos(snap.docs.map((item) => mapearContato(item.id, item.data()))),
      (causa) => registrarErro(causa, 'Não foi possível carregar os contatos.'),
    )
  }, [seniorIdVinculado, registrarErro])

  // 4. Persistência local (uso offline e histórico de eventos).
  useEffect(() => {
    if (!uid || carregandoDados) return
    const dados: DadosLocais = { perfil, lembretes, contatos, eventos }
    AsyncStorage.setItem(chaveDados(uid), JSON.stringify(dados)).catch((causa: unknown) => {
      if (__DEV__) console.warn('[Dados] Não foi possível salvar localmente.', causa)
    })
  }, [uid, perfil, lembretes, contatos, eventos, carregandoDados])

  const alternarLembrete = useCallback(
    async (id: string) => {
      const atual = lembretes.find((item) => item.id === id)
      if (!atual) return
      const novoValor = !atual.tomado

      // Atualização otimista: muda na tela e desfaz se o Firestore recusar.
      setLembretes((itens) => itens.map((item) => (item.id === id ? { ...item, tomado: novoValor } : item)))
      try {
        await updateDoc(doc(bancoDados, 'remedios', id), { taken: novoValor })
      } catch (causa) {
        setLembretes((itens) => itens.map((item) => (item.id === id ? { ...item, tomado: atual.tomado } : item)))
        registrarErro(causa, 'Não foi possível atualizar o remédio.')
      }
    },
    [lembretes, registrarErro],
  )

  const resolverEvento = useCallback((id: string) => {
    setEventos((itens) => itens.map((item) => (item.id === id ? { ...item, resolvido: true } : item)))
  }, [])

  const acionarEmergencia = useCallback(() => {
    const horario = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    setEventos((itens) => [
      {
        id: String(Date.now()),
        titulo: 'Alerta nos óculos',
        descricao: 'Pedido de ajuda enviado à rede de apoio.',
        resolvido: false,
        horario,
      },
      ...itens,
    ])
  }, [])

  const ligarParaContato = useCallback(async (telefone: string) => {
    const numero = telefone.replace(/[^\d+]/g, '')
    if (!numero) {
      setErro('Este contato não tem um telefone válido.')
      return
    }
    try {
      await Linking.openURL(`tel:${numero}`)
    } catch {
      setErro('Não foi possível abrir o discador neste aparelho.')
    }
  }, [])

  const limparErro = useCallback(() => setErro(null), [])

  const valor = useMemo<AplicativoContextoObjeto>(
    () => ({
      perfil,
      lembretes,
      contatos,
      eventos,
      carregandoDados,
      erro,
      limparErro,
      acionarEmergencia,
      alternarLembrete,
      resolverEvento,
      ligarParaContato,
    }),
    [perfil, lembretes, contatos, eventos, carregandoDados, erro, limparErro, acionarEmergencia, alternarLembrete, resolverEvento, ligarParaContato],
  )

  return <ContextoAplicativo.Provider value={valor}>{children}</ContextoAplicativo.Provider>
}

export function useAplicativo() {
  const contexto = useContext(ContextoAplicativo)
  if (!contexto) throw new Error('Falta o <AplicativoProvider> na aplicação!')
  return contexto
}
