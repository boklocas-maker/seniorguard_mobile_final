import { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { CORES, FONTES, TAMANHOS_TEXTO } from '../constants'
import { validarCadastro, validarLogin } from '../services/validacoes'
import type { CampoFormulario, DadosCadastro, DadosLogin, ErrosValidacao, PapelUsuario, ResultadoOperacao } from '../types'
import { AvisoErro } from './AvisoErro'
import { CampoTexto } from './CampoTexto'

export interface FormularioAutenticacaoProps {
  aoEntrar: (dados: DadosLogin) => Promise<ResultadoOperacao>
  aoCadastrar: (dados: DadosCadastro) => Promise<ResultadoOperacao>
}

const dadosIniciais: DadosCadastro = { nome: '', email: '', senha: '', confirmacaoSenha: '', papel: 'cuidador' }

export function FormularioAutenticacao({ aoEntrar, aoCadastrar }: FormularioAutenticacaoProps) {
  const [cadastro, setCadastro] = useState(false)
  const [dados, setDados] = useState<DadosCadastro>(dadosIniciais)
  const [errosCampos, setErrosCampos] = useState<ErrosValidacao>({})
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const alterarCampo = (campo: CampoFormulario, valor: string) => {
    setDados((atual) => ({ ...atual, [campo]: valor }))
    setErrosCampos((atual) => ({ ...atual, [campo]: undefined }))
    setErro(null)
  }

  const alterarModo = (novoModo: boolean) => {
    setCadastro(novoModo)
    setErrosCampos({})
    setErro(null)
  }

  const alterarPapel = (papel: PapelUsuario) => setDados((atual) => ({ ...atual, papel }))

  const enviar = async () => {
    if (enviando) return

    const erros = cadastro ? validarCadastro(dados) : validarLogin(dados)
    setErrosCampos(erros)
    if (Object.keys(erros).length) {
      setErro('Corrija os campos destacados.')
      return
    }

    setEnviando(true)
    setErro(null)
    try {
      const resultado = cadastro ? await aoCadastrar(dados) : await aoEntrar(dados)
      if (!resultado.sucesso) setErro(resultado.mensagem)
    } catch {
      setErro('Ocorreu um erro inesperado. Tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.abas}>
        <Pressable
          accessibilityRole='tab'
          accessibilityState={{ selected: !cadastro }}
          onPress={() => alterarModo(false)}
          style={[styles.aba, !cadastro && styles.abaAtiva]}
        >
          <Text style={[styles.textoAba, !cadastro && styles.textoAbaAtiva]}>Login</Text>
        </Pressable>
        <Pressable
          accessibilityRole='tab'
          accessibilityState={{ selected: cadastro }}
          onPress={() => alterarModo(true)}
          style={[styles.aba, cadastro && styles.abaAtiva]}
        >
          <Text style={[styles.textoAba, cadastro && styles.textoAbaAtiva]}>Registro</Text>
        </Pressable>
      </View>

      <AvisoErro mensagem={erro} aoFechar={() => setErro(null)} />

      {cadastro ? (
        <>
          <Text style={styles.rotulo}>Eu sou</Text>
          <View style={styles.papeis}>
            <Pressable
              accessibilityRole='radio'
              accessibilityState={{ checked: dados.papel === 'cuidador' }}
              onPress={() => alterarPapel('cuidador')}
              style={[styles.papel, dados.papel === 'cuidador' && styles.papelAtivo]}
            >
              <Text style={styles.textoPapel}>Cuidador</Text>
            </Pressable>
            <Pressable
              accessibilityRole='radio'
              accessibilityState={{ checked: dados.papel === 'idoso' }}
              onPress={() => alterarPapel('idoso')}
              style={[styles.papel, dados.papel === 'idoso' && styles.papelAtivo]}
            >
              <Text style={styles.textoPapel}>Idoso</Text>
            </Pressable>
          </View>
          <CampoTexto
            value={dados.nome}
            onChangeText={(valor) => alterarCampo('nome', valor)}
            placeholder='Nome completo'
            autoCapitalize='words'
            autoComplete='name'
            erro={errosCampos.nome}
          />
        </>
      ) : null}

      <CampoTexto
        value={dados.email}
        onChangeText={(valor) => alterarCampo('email', valor)}
        placeholder='E-mail'
        autoCapitalize='none'
        autoComplete='email'
        keyboardType='email-address'
        erro={errosCampos.email}
      />
      <CampoTexto
        value={dados.senha}
        onChangeText={(valor) => alterarCampo('senha', valor)}
        placeholder='Senha'
        autoCapitalize='none'
        autoComplete={cadastro ? 'new-password' : 'current-password'}
        senha
        erro={errosCampos.senha}
        onSubmitEditing={cadastro ? undefined : () => void enviar()}
      />
      {cadastro ? (
        <CampoTexto
          value={dados.confirmacaoSenha}
          onChangeText={(valor) => alterarCampo('confirmacaoSenha', valor)}
          placeholder='Confirmar senha'
          autoCapitalize='none'
          autoComplete='new-password'
          senha
          erro={errosCampos.confirmacaoSenha}
          onSubmitEditing={() => void enviar()}
        />
      ) : null}

      <Pressable
        accessibilityRole='button'
        disabled={enviando}
        onPress={() => void enviar()}
        style={[styles.botao, enviando && styles.botaoDesativado]}
      >
        {enviando ? (
          <ActivityIndicator color={CORES.branco} />
        ) : (
          <Text style={styles.botaoTexto}>{cadastro ? 'Criar conta' : 'Entrar'}</Text>
        )}
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: CORES.branco,
    borderRadius: 20,
    padding: 20,
    elevation: 3,
  },
  abas: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: CORES.borda,
    marginBottom: 22,
  },
  aba: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  abaAtiva: {
    borderBottomWidth: 2,
    borderBottomColor: CORES.primaria,
  },
  textoAba: {
    color: CORES.textoSecundario,
    fontFamily: FONTES.principal,
    fontSize: TAMANHOS_TEXTO.corpo,
  },
  textoAbaAtiva: {
    color: CORES.texto,
    fontWeight: '700',
  },
  rotulo: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
    fontWeight: '700',
    marginBottom: 8,
  },
  papeis: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  papel: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    backgroundColor: CORES.fundo,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  papelAtivo: {
    backgroundColor: CORES.fundoVerdeClaro,
    borderColor: CORES.primaria,
  },
  textoPapel: {
    color: CORES.texto,
    fontFamily: FONTES.principal,
  },
  botao: {
    backgroundColor: CORES.primaria,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    marginTop: 4,
  },
  botaoDesativado: {
    opacity: 0.7,
  },
  botaoTexto: {
    color: CORES.branco,
    fontFamily: FONTES.principal,
    fontWeight: '700',
    fontSize: TAMANHOS_TEXTO.corpoAmplo,
  },
})
