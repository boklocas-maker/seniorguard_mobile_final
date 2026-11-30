import { Redirect } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AvisoErro } from '../components/AvisoErro'
import { useAplicativo } from '../context/AplicativoContext'
import { useAutenticacao } from '../hooks/useAutenticacao'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../constants'

export default function RotaIdoso() {
  const { usuarioContexto, carregando, deslogar } = useAutenticacao()
  const { perfil, lembretes, erro, limparErro, acionarEmergencia, alternarLembrete } = useAplicativo()
  const [erroSaida, setErroSaida] = useState<string | null>(null)
  const [saindo, setSaindo] = useState(false)

  if (carregando) return null
  if (!usuarioContexto) return <Redirect href='/login' />
  if (usuarioContexto.papel !== 'idoso') return <Redirect href='/(auth)/inicio' />

  const sair = async () => {
    setSaindo(true)
    const resultado = await deslogar()
    if (!resultado.sucesso) setErroSaida(resultado.mensagem)
    setSaindo(false)
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.tela}>
      <StatusBar style='light' />
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text style={styles.titulo}>Olá, {perfil.nome || usuarioContexto.nome || 'Idoso'}</Text>
        <AvisoErro
          mensagem={erroSaida ?? erro}
          aoFechar={() => {
            setErroSaida(null)
            limparErro()
          }}
        />
        <View style={styles.card}><Text style={styles.rotulo}>Cuidador</Text><Text style={styles.valor}>{perfil.cuidador || 'Sem cuidador cadastrado'}</Text></View>
        {lembretes.map((item) => <Pressable key={item.id} accessibilityRole='button' onPress={() => void alternarLembrete(item.id)} style={styles.lembrete}><Text style={styles.lembreteNome}>{item.nome}</Text><Text style={styles.lembreteTexto}>{item.horario} · {item.dosagem}</Text><Text style={styles.lembreteTexto}>{item.tomado ? 'Marcado como tomado' : 'Ainda não foi tomado'}</Text></Pressable>)}
        <Pressable accessibilityRole='button' style={styles.sos} onPress={acionarEmergencia}><Text style={styles.sosTexto}>Solicitar ajuda</Text></Pressable>
        <Pressable accessibilityRole='button' disabled={saindo} style={styles.sair} onPress={() => void sair()}>
          {saindo ? <ActivityIndicator color={CORES.texto} /> : <Text style={styles.sairTexto}>Sair</Text>}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.texto,
  },
  conteudo: {
    flexGrow: 1,
    padding: 24,
  },
  titulo: {
    color: CORES.branco,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.titulo,
    fontWeight: '800',
    marginBottom: 18,
  },
  card: {
    backgroundColor: CORES.superficie,
    borderRadius: 16,
    padding: 18,
    marginBottom: 18,
  },
  rotulo: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.pequeno,
  },
  valor: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.corpoAmplo,
    fontWeight: '700',
    marginTop: 6,
  },
  lembrete: {
    backgroundColor: CORES.superficie,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  lembreteNome: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.corpoAmplo,
    fontWeight: '700',
  },
  lembreteTexto: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.corpo,
    marginTop: 4,
  },
  sos: {
    backgroundColor: CORES.perigo,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  sosTexto: {
    color: CORES.branco,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.corpoAmplo,
    fontWeight: '700',
  },
  sair: {
    backgroundColor: CORES.superficie,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  sairTexto: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontWeight: '700',
  },
})
