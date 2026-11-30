import { ScrollView, StyleSheet, Text } from 'react-native'
import { ItemLembrete } from '../../components/ItemLembrete'
import { useAplicativo } from '../../context/AplicativoContext'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../../constants'

export default function RotaLembretes() {
  const { lembretes, alternarLembrete } = useAplicativo()

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Lembretes</Text>
      {lembretes.length === 0 ? (
        <Text style={styles.vazio}>Nenhuma medicação cadastrada.</Text>
      ) : (
        lembretes.map((item) => <ItemLembrete key={item.id} lembrete={item} aoAlternar={alternarLembrete} />)
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.branco,
  },
  container: {
    padding: 24,
  },
  titulo: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.titulo,
    fontWeight: '800',
    marginBottom: 18,
  },
  vazio: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
  },
})
