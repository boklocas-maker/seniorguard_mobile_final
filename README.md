O SeniorGuard é uma solução criada para aumentar a segurança e facilitar o cuidado de pessoas idosas. O projeto combina um aplicativo, um dispositivo em formato de óculos, Arduino e sensores de movimento.

O Arduino é responsável por controlar os sensores presentes no dispositivo e coletar informações sobre os movimentos do idoso. O acelerômetro e o giroscópio ajudam a identificar mudanças bruscas de movimento, inclinações e possíveis quedas. Esses sensores permitem acompanhar a movimentação do usuário e identificar situações que possam representar algum risco.

Quando uma situação de emergência é identificada, o sistema gera um alerta para informar o cuidador.

O aplicativo complementa o dispositivo, permitindo acompanhar medicamentos, visualizar o cuidador, consultar alertas e contatos de emergência. O cuidador pode acompanhar essas informações e verificar possíveis ocorrências.

O objetivo do SeniorGuard é unir sensores e tecnologia para aumentar a segurança do idoso, facilitar o acompanhamento pelo cuidador e possibilitar uma resposta mais rápida em situações de emergência.

O aplicativo possui duas áreas principais:

Aplicativo do idoso: permite acompanhar medicamentos, visualizar o cuidador e solicitar ajuda.

Aplicativo do cuidador: permite acompanhar medicamentos, alertas, histórico e contatos do idoso.

O aplicativo foi desenvolvido em React Native com Expo e utiliza o Firebase como back-end.

Projeto do idoso

A área do idoso possui uma interface simples com o nome do usuário, nome do cuidador, lembretes de medicamentos, horários, dosagens e um botão para solicitar ajuda.

O usuário pode marcar os medicamentos como tomados, e essas informações podem ser atualizadas no Firebase.

O botão Solicitar ajuda registra um alerta no aplicativo. A integração com os óculos e o envio do alerta para o cuidador ainda estão em desenvolvimento.

Projeto do cuidador

A área do cuidador é dividida em quatro partes:

Início: mostra um resumo dos medicamentos e alertas.

Histórico: apresenta os eventos registrados e permite marcar alertas como resolvidos.

Remédios: mostra os medicamentos e permite atualizar seu status.

Contatos: apresenta o cuidador e outros contatos de emergência.

O cadastro permite escolher entre os perfis idoso e cuidador. O login é feito usando e-mail e senha.

Tecnologias utilizadas

O aplicativo utiliza React Native, Expo, TypeScript, Expo Router, Firebase, AsyncStorage, Lucide Icons e Plus Jakarta Sans.

Organização do projeto

O projeto está dentro da pasta `mobile/`:

```text
mobile/
├── src/
│   ├── app/          # telas e navegação (expo-router)
│   ├── components/   # componentes reutilizáveis (props tipadas com interface)
│   ├── constants/    # cores, fontes e tamanhos
│   ├── context/      # AutenticacaoContexto (sessão) e AplicativoContext (dados)
│   ├── hooks/        # useAutenticacao (cadastro, login e logout)
│   ├── services/     # Firebase, validações e tradução de erros
│   └── types/        # types das entidades
├── assets/           # imagens, ícones e fontes
├── app.json          # configuração do Expo
├── package.json      # dependências
├── .env.example      # modelo das variáveis de ambiente
└── .env              # configurações do Firebase (não versionado)
```

Navegação

O aplicativo verifica o perfil do usuário para direcioná-lo à área correta.

Usuário não logado: tela de login.

Perfil idoso: tela do idoso.

Perfil cuidador: área do cuidador.

Firebase

O Firebase é utilizado para o login e armazenamento dos dados.

O Firebase Authentication controla o cadastro e login dos usuários.

O Cloud Firestore armazena informações dos usuários, idosos, medicamentos e contatos.

Como executar

1. Instale as dependências com `npm install`.
2. Copie `.env.example` para `.env` e preencha as chaves do projeto Firebase. O `.env` está no `.gitignore` e nunca deve ir para o GitHub.
3. Inicie com `npx expo start`.

Autenticação

A autenticação foi organizada em camadas, cada uma com uma responsabilidade:

Conexão (`src/services/firebase.ts`): inicializa o Firebase com as variáveis `EXPO_PUBLIC_FIREBASE_*` do `.env`, mantém a sessão salva com AsyncStorage e avisa no console se alguma variável estiver faltando.

Contexto (`src/context/AutenticacaoContexto.tsx`): é a única fonte do usuário logado no app. Escuta o `onAuthStateChanged` e o documento `usuarios/{uid}` no Firestore para obter nome, papel (idoso ou cuidador) e o idoso vinculado. Expõe `usuarioContexto`, `carregando`, `erroSessao`, `logarContexto` e `deslogarContexto`.

Hook (`src/hooks/useAutenticacao.tsx`): é o que as telas usam. Reúne as três operações:

- `criarAutenticacaoUsuario`: valida os dados, cria a conta no Firebase Authentication, grava o nome no perfil e cria o documento em `usuarios` com o papel escolhido. Se alguma etapa depois da criação da conta falhar, a conta é removida para não ficar um cadastro incompleto.
- `validarUsuario`: valida os campos e faz o login com e-mail e senha.
- `deslogar`: encerra a sessão no Firebase e limpa o contexto.

Todas retornam um `ResultadoOperacao` (`{ sucesso: true }` ou `{ sucesso: false, mensagem }`), para a tela decidir o que mostrar.

Tratamento de exceções

- `src/services/validacoes.ts` valida os formulários antes de chamar o Firebase (e-mail válido, senha com no mínimo 6 caracteres, confirmação de senha e nome completo). Os erros aparecem embaixo de cada campo.
- `src/services/errosFirebase.ts` traduz os códigos de erro do Firebase (por exemplo `auth/invalid-credential`, `auth/email-already-in-use`, `auth/network-request-failed`, `permission-denied`) para mensagens em português.
- As leituras do Firestore em tempo real e as gravações (como marcar um remédio como tomado) tratam falhas: a tela mostra um aviso e, no caso do remédio, a alteração é desfeita.
- Leituras do armazenamento local são protegidas contra dados corrompidos, e o app continua funcionando com os dados salvos quando o Firestore está indisponível.
- O componente `AvisoErro` exibe essas mensagens de forma padronizada nas telas.

TypeScript

- Entidades são declaradas com `type` em `src/types` (`UsuarioAplicativo`, `PerfilIdoso`, `LembreteMedicamento`, `ContatoEmergencia`, `EventoSeguranca`, `DadosCadastro`, `ResultadoOperacao` etc.).
- Props de componentes são declaradas com `interface` junto de cada componente (`CabecalhoProps`, `FormularioAutenticacaoProps`, `CampoTextoProps`, `AvisoErroProps`, `ItemLembreteProps`, `ItemContatoProps`, `CartaoEventoProps`).

