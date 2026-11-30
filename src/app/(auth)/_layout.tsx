import { Tabs, Redirect } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Lucide } from '@react-native-vector-icons/lucide'
import { useAplicativo } from '../../context/AplicativoContext'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../../constants'
import { AvisoErro } from '../../components/AvisoErro'
import { Cabecalho } from '../../components/Cabecalho'

export default function LayoutAbas() {
  const { usuarioContexto, carregando, deslogar } = useAutenticacao()
  const { erro, limparErro } = useAplicativo()
  const [erroSaida, setErroSaida] = useState<string | null>(null)
  const [saindo, setSaindo] = useState(false)

  if (carregando) return null
  if (!usuarioContexto) return <Redirect href='/login' />
  if (usuarioContexto.papel === 'idoso') return <Redirect href='/idoso' />

  const sair = async () => {
    setSaindo(true)
    const resultado = await deslogar()
    if (!resultado.sucesso) setErroSaida(resultado.mensagem)
    setSaindo(false)
  }

  const mensagem = erroSaida ?? erro
  const fecharAviso = () => {
    setErroSaida(null)
    limparErro()
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={estilos.tela}>
      <StatusBar style='dark' />
      <Cabecalho titulo='SeniorGuard' aoSair={() => void sair()} saindo={saindo} />
      {mensagem ? (
        <View style={estilos.aviso}>
          <AvisoErro mensagem={mensagem} aoFechar={fecharAviso} />
        </View>
      ) : null}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: CORES.primaria,
          tabBarInactiveTintColor: CORES.textoInativo,
          tabBarLabelStyle: {
            fontFamily: FONTES.principal,
            fontSize: TAMANHOS_TEXTO.micro,
          },
          tabBarStyle: {
            height: 62,
            paddingTop: 7,
            backgroundColor: CORES.branco,
            borderTopColor: CORES.borda,
          },
        }}
      >
        <Tabs.Screen
          name='inicio'
          options={{
            title: 'Início',
            tabBarIcon: ({ color }) => <Lucide name='house' color={color} size={20} />,
          }}
        />
        <Tabs.Screen
          name='historico'
          options={{
            title: 'Histórico',
            tabBarIcon: ({ color }) => <Lucide name='clock-3' color={color} size={20} />,
          }}
        />
        <Tabs.Screen
          name='lembretes'
          options={{
            title: 'Remédios',
            tabBarIcon: ({ color }) => <Lucide name='pill' color={color} size={20} />,
          }}
        />
        <Tabs.Screen
          name='contatos'
          options={{
            title: 'Contatos',
            tabBarIcon: ({ color }) => <Lucide name='phone' color={color} size={20} />,
          }}
        />
      </Tabs>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  aviso: {
    paddingHorizontal: 22,
  },
})
