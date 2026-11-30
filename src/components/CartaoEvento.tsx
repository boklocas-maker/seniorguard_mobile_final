import { Pressable, StyleSheet, Text, View } from 'react-native'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../constants'
import type { EventoSeguranca } from '../types'

export interface CartaoEventoProps {
  evento: EventoSeguranca
  aoResolver: (id: string) => void
}

export function CartaoEvento({ evento, aoResolver }: CartaoEventoProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.nome}>{evento.titulo}</Text>
      <Text style={styles.descricao}>{evento.descricao}</Text>
      <Text style={styles.meta}>{evento.horario}</Text>
      {evento.resolvido ? (
        <Text style={styles.resolvido}>Atendido</Text>
      ) : (
        <Pressable accessibilityRole='button' onPress={() => aoResolver(evento.id)}>
          <Text style={styles.botao}>Marcar como atendido</Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: CORES.fundo,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  nome: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.corpoAmplo,
    fontWeight: '700',
  },
  descricao: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    marginTop: 6,
  },
  meta: {
    color: CORES.textoInativo,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.pequeno,
    marginTop: 8,
  },
  botao: {
    color: CORES.primaria,
    fontFamily: FONTES.principal,
    fontWeight: '700',
    marginTop: 10,
  },
  resolvido: {
    color: CORES.sucesso,
    fontFamily: FONTES.principal,
    fontWeight: '700',
    marginTop: 10,
  },
})
