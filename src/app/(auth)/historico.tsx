import { ScrollView, StyleSheet, Text } from 'react-native'
import { CartaoEvento } from '../../components/CartaoEvento'
import { useAplicativo } from '../../context/AplicativoContext'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../../constants'

export default function RotaHistorico() {
  const { eventos, resolverEvento } = useAplicativo()

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Histórico</Text>
      {eventos.length === 0 ? (
        <Text style={styles.vazio}>Nenhum evento registrado.</Text>
      ) : (
        eventos.map((evento) => <CartaoEvento key={evento.id} evento={evento} aoResolver={resolverEvento} />)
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
