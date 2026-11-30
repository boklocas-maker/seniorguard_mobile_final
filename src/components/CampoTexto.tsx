import { Lucide } from '@react-native-vector-icons/lucide'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../constants'

export interface CampoTextoProps extends Omit<TextInputProps, 'style' | 'secureTextEntry'> {
  erro?: string
  senha?: boolean
}

export function CampoTexto({ erro, senha = false, ...propsInput }: CampoTextoProps) {
  const [senhaVisivel, setSenhaVisivel] = useState(false)

  return (
    <View style={styles.container}>
      <View style={[styles.caixa, erro ? styles.caixaErro : null]}>
        <TextInput
          {...propsInput}
          secureTextEntry={senha && !senhaVisivel}
          placeholderTextColor={CORES.textoInativo}
          style={styles.input}
        />
        {senha ? (
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
            hitSlop={10}
            onPress={() => setSenhaVisivel((atual) => !atual)}
            style={styles.icone}
          >
            <Lucide name={senhaVisivel ? 'eye-off' : 'eye'} color={CORES.textoSecundario} size={18} />
          </Pressable>
        ) : null}
      </View>
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CORES.fundo,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: CORES.fundo,
  },
  caixaErro: {
    borderColor: CORES.erro,
  },
  input: {
    flex: 1,
    color: CORES.texto,
    fontFamily: FONTES.principal,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  icone: {
    paddingHorizontal: 12,
  },
  erro: {
    color: CORES.erro,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.pequeno,
    marginTop: 4,
    marginLeft: 4,
  },
})
