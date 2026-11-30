import { Lucide } from '@react-native-vector-icons/lucide'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../constants'

export interface AvisoErroProps {
  mensagem: string | null
  aoFechar?: () => void
}

export function AvisoErro({ mensagem, aoFechar }: AvisoErroProps) {
  if (!mensagem) return null

  return (
    <View accessibilityRole='alert' style={styles.container}>
      <Lucide name='circle-alert' color={CORES.erroEscuro} size={18} />
      <Text style={styles.texto}>{mensagem}</Text>
      {aoFechar ? (
        <Pressable accessibilityRole='button' accessibilityLabel='Fechar aviso' hitSlop={10} onPress={aoFechar}>
          <Lucide name='x' color={CORES.erroEscuro} size={18} />
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: CORES.fundoErro,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  texto: {
    flex: 1,
    color: CORES.erroEscuro,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.corpoPequeno,
  },
})
