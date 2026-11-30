import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { ItemContato } from '../../components/ItemContato'
import { useAplicativo } from '../../context/AplicativoContext'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../../constants'

export default function RotaContatos() {
  const { contatos, perfil, ligarParaContato } = useAplicativo()

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Contatos</Text>
      <Text style={styles.subtitulo}>Rede de apoio e emergência</Text>
      <View style={styles.destaque}>
        <Text style={styles.rotulo}>Cuidador principal</Text>
        <Text style={styles.valor}>{perfil.cuidador || 'Não informado'}</Text>
      </View>
      {contatos.length === 0 ? (
        <Text style={styles.vazio}>Nenhum contato cadastrado.</Text>
      ) : contatos.map((contato) => (
        <ItemContato key={contato.id} contato={contato} aoLigar={ligarParaContato} />
      ))}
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
  },
  subtitulo: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    marginTop: 6,
    marginBottom: 18,
  },
  destaque: {
    backgroundColor: CORES.fundoVerdeClaro,
    borderRadius: 14,
    padding: 16,
    marginBottom: 18,
  },
  rotulo: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    fontSize: 12,
  },
  valor: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontWeight: '700',
    marginTop: 5,
  },
  vazio: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
  },
})
