import { Redirect, router } from 'expo-router'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AvisoErro } from '../components/AvisoErro'
import { FormularioAutenticacao } from '../components/FormularioAutenticacao'
import { CORES, FONTES } from '../constants'
import { useAutenticacao } from '../hooks/useAutenticacao'

export default function RotaLogin() {
  const { usuarioContexto, carregando, erroSessao, validarUsuario, criarAutenticacaoUsuario } = useAutenticacao()

  if (carregando) return null
  if (usuarioContexto) return <Redirect href={usuarioContexto.papel === 'idoso' ? '/idoso' : '/(auth)/inicio'} />

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.tela}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.tela}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps='handled'>
          <View style={styles.conteudo}>
            <Text style={styles.marca}>SeniorGuard</Text>
            <Text style={styles.tagline}>Segurança e cuidado, todos os dias.</Text>
            <AvisoErro mensagem={erroSessao} />
            <FormularioAutenticacao aoEntrar={validarUsuario} aoCadastrar={criarAutenticacaoUsuario} />
          </View>

          <Pressable accessibilityRole='link' onPress={() => router.push('/sobre')} style={styles.sobre}>
            <Text style={styles.sobreTexto}>Sobre o projeto</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  container: {
    flexGrow: 1,
    backgroundColor: CORES.fundo,
    padding: 24,
    justifyContent: 'space-between',
  },
  conteudo: {
    flex: 1,
    justifyContent: 'center',
  },
  marca: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontSize: 32,
    fontWeight: '800',
  },
  tagline: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    marginTop: 6,
    marginBottom: 28,
  },
  sobre: {
    alignItems: 'center',
    padding: 18,
  },
  sobreTexto: {
    color: CORES.primaria,
    fontFamily: FONTES.principal,
    textDecorationLine: 'underline',
  },
})
