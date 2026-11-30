import { Pressable, StyleSheet, Text, View } from 'react-native'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../constants'
import type { LembreteMedicamento } from '../types'

export interface ItemLembreteProps {
  lembrete: LembreteMedicamento
  aoAlternar: (id: string) => void
  rotuloTomado?: string
}

export function ItemLembrete({ lembrete, aoAlternar, rotuloTomado = 'Tomado' }: ItemLembreteProps) {
  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={`${lembrete.nome}, ${lembrete.tomado ? rotuloTomado : 'pendente'}. Toque para alterar.`}
      onPress={() => aoAlternar(lembrete.id)}
      style={styles.item}
    >
      <View style={styles.textos}>
        <Text style={styles.horario}>{lembrete.horario}</Text>
        <Text style={[styles.nome, lembrete.tomado && styles.tomado]}>{lembrete.nome}</Text>
        <Text style={styles.dosagem}>{lembrete.dosagem}</Text>
      </View>
      <Text style={[styles.status, lembrete.tomado && styles.confirmado]}>
        {lembrete.tomado ? rotuloTomado : 'Pendente'}
      </Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textos: {
    flex: 1,
    marginRight: 10,
  },
  horario: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.pequeno,
  },
  nome: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontWeight: '700',
    fontSize: TAMANHOS_TEXTO.corpoAmplo,
    marginTop: 3,
  },
  dosagem: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.pequeno,
    marginTop: 3,
  },
  tomado: {
    textDecorationLine: 'line-through',
    color: CORES.textoInativo,
  },
  status: {
    color: CORES.alerta,
    backgroundColor: CORES.fundoAlerta,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 14,
    overflow: 'hidden',
    fontFamily: FONTES.principal,
    fontSize: 11,
  },
  confirmado: {
    color: CORES.sucesso,
    backgroundColor: CORES.fundoVerdeClaro,
  },
})
