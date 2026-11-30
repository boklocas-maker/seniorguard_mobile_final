import { Lucide } from '@react-native-vector-icons/lucide'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../constants'
import type { ContatoEmergencia } from '../types'

export interface ItemContatoProps {
  contato: ContatoEmergencia
  aoLigar: (telefone: string) => void
}

export function ItemContato({ contato, aoLigar }: ItemContatoProps) {
  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={`Ligar para ${contato.nome}`}
      onPress={() => aoLigar(contato.telefone)}
      style={styles.item}
    >
      <View>
        <Text style={styles.nome}>{contato.nome}</Text>
        <Text style={styles.telefone}>{contato.telefone}</Text>
      </View>
      <View style={styles.acao}>
        <Lucide name='phone' color={CORES.primaria} size={14} />
        <Text style={styles.ligar}>LIGAR</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  item: {
    backgroundColor: CORES.fundo,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nome: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontWeight: '700',
    fontSize: TAMANHOS_TEXTO.corpoAmplo,
  },
  telefone: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    marginTop: 4,
  },
  acao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ligar: {
    color: CORES.primaria,
    fontFamily: FONTES.principal,
    fontWeight: '800',
    fontSize: TAMANHOS_TEXTO.pequeno,
  },
})
