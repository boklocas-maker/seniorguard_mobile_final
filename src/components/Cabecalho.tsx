import { Lucide } from '@react-native-vector-icons/lucide'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../constants'

export interface CabecalhoProps {
  titulo: string
  aoSair: () => void
  saindo?: boolean
}

export function Cabecalho({ titulo, aoSair, saindo = false }: CabecalhoProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>{titulo}</Text>
      <Pressable
        accessibilityRole='button'
        accessibilityLabel='Sair da conta'
        accessibilityState={{ disabled: saindo, busy: saindo }}
        disabled={saindo}
        onPress={aoSair}
        style={styles.botao}
      >
        {saindo ? (
          <ActivityIndicator color={CORES.cinzaVerde} size='small' />
        ) : (
          <Lucide name='log-out' color={CORES.cinzaVerde} size={19} />
        )}
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    minHeight: 54,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titulo: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.corpoAmplo,
    fontWeight: '800',
  },
  botao: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
