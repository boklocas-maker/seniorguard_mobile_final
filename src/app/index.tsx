import { Redirect } from 'expo-router'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { CORES } from '../constants'
import { useAutenticacao } from '../hooks/useAutenticacao'

export default function RotaInicial() {
  const { usuarioContexto, carregando } = useAutenticacao()

  if (carregando) {
    return (
      <View style={estilos.carregando}>
        <ActivityIndicator color={CORES.primaria} size='large' />
      </View>
    )
  }

  if (!usuarioContexto) return <Redirect href='/login' />
  return <Redirect href={usuarioContexto.papel === 'idoso' ? '/idoso' : '/(auth)/inicio'} />
}

const estilos = StyleSheet.create({
  carregando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CORES.fundo,
  },
})
